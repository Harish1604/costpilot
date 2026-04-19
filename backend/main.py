from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from random import randint
from gcp_client import get_cloud_run_services


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

resources = [
    {"name": "heliix-backend", "cpu": 9, "cost": 36},
    {"name": "db-instance", "cpu": 62, "cost": 58},
    {"name": "storage-bucket", "cpu": 0, "cost": 12},
]

def get_status(cpu):
    if cpu == 0:
        return "Unused"
    elif cpu < 15:
        return "Idle"
    elif cpu > 80:
        return "Overloaded"
    return "Healthy"

@app.get("/summary")
def summary():
    current_resources = get_cloud_run_services()
    if not current_resources or (len(current_resources) > 0 and "error" in current_resources[0]):
        return {"monthly_cost": 0, "potential_savings": 0, "waste_score": 0}

    total = sum(r["cost"] for r in current_resources)
    savings = sum(r["cost"] for r in current_resources if r["cpu"] < 15)
    waste = int((savings / total) * 100) if total > 0 else 0

    return {
        "monthly_cost": round(total, 2),
        "potential_savings": round(savings, 2),
        "waste_score": waste
    }

@app.get("/resources")
def resources():
    return get_cloud_run_services()

@app.get("/recommendations")
def recommendations():
    current_resources = get_cloud_run_services()
    if not current_resources or (len(current_resources) > 0 and "error" in current_resources[0]):
        return ["Unable to fetch live recommendations."]

    tips = []
    for r in current_resources:
        status = get_status(r["cpu"])
        if status == "Unused":
            tips.append(f"Delete {r['name']} to remove wasted spend.")
        elif status == "Idle":
            tips.append(f"Downsize {r['name']} or schedule shutdown.")
        elif status == "Overloaded":
            tips.append(f"Scale {r['name']} to avoid performance issues.")

    if not tips:
        tips.append("All services are optimized.")
    return tips