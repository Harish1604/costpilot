import os
from google.cloud import run_v2
from google.cloud import monitoring_v3
from google.oauth2 import service_account
from datetime import datetime, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
KEY_PATH = os.path.join(BASE_DIR, "gcp-key.json")

PROJECT_ID = "YOUR-PROJECT-ID"
REGION = "YOUR-REGION"

creds = service_account.Credentials.from_service_account_file(KEY_PATH)

run_client = run_v2.ServicesClient(credentials=creds)
metric_client = monitoring_v3.MetricServiceClient(credentials=creds)


def get_request_count(service_name):
    project_name = f"projects/{PROJECT_ID}"

    interval = monitoring_v3.TimeInterval(
        {
            "end_time": datetime.utcnow(),
            "start_time": datetime.utcnow() - timedelta(hours=24),
        }
    )

    results = metric_client.list_time_series(
        request={
            "name": project_name,
            "filter": f'metric.type="run.googleapis.com/request_count" AND resource.labels.service_name="{service_name}"',
            "interval": interval,
            "view": monitoring_v3.ListTimeSeriesRequest.TimeSeriesView.FULL,
        }
    )

    total = 0

    for series in results:
        for point in series.points:
            total += point.value.int64_value

    return total


def get_cloud_run_services():
    parent = f"projects/{PROJECT_ID}/locations/{REGION}"
    services = run_client.list_services(parent=parent)

    result = []

    for svc in services:
        name = svc.name.split("/")[-1]

        requests = get_request_count(name)

        result.append({
            "name": name,
            "cpu": min(100, requests // 10),
            "cost": round(requests * 0.00001, 2),
            "status": "Healthy",
            "requests": requests
        })

    return result