from __future__ import annotations

import re
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient(timeout=5)
    yield
    await app.state.http.aclose()


app = FastAPI(docs_url=None, redoc_url=None, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend" / "dist"


def _extract_ip(request: Request) -> str | None:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    real_ip = request.headers.get("x-real-ip")
    if real_ip:
        return real_ip
    client = request.client
    if client:
        return client.host
    return None


def _is_local(ip: str | None) -> bool:
    if not ip:
        return True
    return ip in ("127.0.0.1", "::1", "localhost")


async def _fetch_ip_from_ipify(http: httpx.AsyncClient) -> str | None:
    try:
        r = await http.get("https://api.ipify.org?format=json")
        r.raise_for_status()
        return r.json().get("ip")
    except httpx.HTTPError:
        return None


async def _fetch_geo_ipapi(http: httpx.AsyncClient, ip: str) -> dict | None:
    try:
        r = await http.get(f"https://ipapi.co/{ip}/json/")
        r.raise_for_status()
        data = r.json()
        if data.get("city") and not data.get("error"):
            return {
                "ip": ip,
                "city": data.get("city"),
                "region": data.get("region"),
                "country_name": data.get("country_name"),
                "org": data.get("org"),
                "timezone": data.get("timezone"),
                "latitude": data.get("latitude"),
                "longitude": data.get("longitude"),
                "asn": data.get("asn"),
                "utc_offset": data.get("utc_offset"),
            }
    except httpx.HTTPError:
        pass
    return None


async def _fetch_geo_ipapi_com(http: httpx.AsyncClient, ip: str) -> dict | None:
    try:
        r = await http.get(
            f"http://ip-api.com/json/{ip}",
            params={"fields": "city,regionName,country,isp,timezone,lat,lon,as"},
        )
        r.raise_for_status()
        data = r.json()
        if data.get("city"):
            as_value = data.get("as", "")
            asn_match = None
            if as_value:
                m = re.match(r"^(AS\d+)", as_value)
                asn_match = m.group(1) if m else None
            return {
                "ip": ip,
                "city": data.get("city"),
                "region": data.get("regionName"),
                "country_name": data.get("country"),
                "org": data.get("isp"),
                "timezone": data.get("timezone"),
                "latitude": data.get("lat"),
                "longitude": data.get("lon"),
                "asn": asn_match,
                "utc_offset": None,
            }
    except httpx.HTTPError:
        pass
    return None


async def _resolve_ip(request: Request) -> str | None:
    ip = _extract_ip(request)
    if _is_local(ip):
        ip = await _fetch_ip_from_ipify(request.app.state.http)
    return ip


@app.get("/api/ip")
async def get_ip(request: Request) -> JSONResponse:
    ip = await _resolve_ip(request)
    if not ip:
        return JSONResponse({"ip": "IP nao encontrado"})
    return JSONResponse({"ip": ip})


@app.get("/api/geo")
async def get_geo(request: Request) -> JSONResponse:
    ip = await _resolve_ip(request)
    if not ip:
        return JSONResponse({"ip": "IP nao encontrado"})

    http = request.app.state.http
    geo = await _fetch_geo_ipapi(http, ip)
    if not geo:
        geo = await _fetch_geo_ipapi_com(http, ip)
    if not geo:
        geo = {"ip": ip}

    return JSONResponse(geo)


# Serve frontend static files (production)
if FRONTEND_DIR.is_dir():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
