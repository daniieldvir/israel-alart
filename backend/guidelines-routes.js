// backend/guidelines-routes.js
export function registerGuidelinesRoutes(app) {
  const TIME_TO_SHELTER_SECONDS_BY_REGION = {
    north: 60,
    center: 90,
    south: 45,
  };

  const buildGuidelinesResponse = (region) => ({
    regionId: region.regionId,
    regionName: region.regionName,
    timeToShelterSeconds: TIME_TO_SHELTER_SECONDS_BY_REGION[region.regionId] ?? 60,
    guidelines: [
      {
        title: "מקלטים ומרחבים מוגנים",
        text: "יש להיכנס למרחב מוגן בהתאם לזמן ההתגוננות שנקבע לאזור ולשמור בו עד קבלת אישור יציאה.",
      },
      {
        title: "שהייה בחוץ",
        text: "בזמן אזעקה יש להפסיק כל פעילות, להיכנס בהקדם למרחב מוגן קרוב ולא להישאר באזורים פתוחים.",
      },
      {
        title: "התקהלויות",
        text: "מומלץ להימנע מהתקהלויות גדולות במרחב פתוח ולהכיר מראש את המרחבים המוגנים הקרובים.",
      },
    ],
    updatedAt: new Date().toISOString(),
  });

  // לפי מיקום (lat/lng)
  app.get("/api/guidelines", (req, res) => {
    const { lat, lng } = req.query;

    const parsedLat = typeof lat === "string" ? Number(lat) : NaN;
    const parsedLng = typeof lng === "string" ? Number(lng) : NaN;

    if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
      return res
        .status(400)
        .json({ error: "Invalid or missing lat/lng parameters" });
    }

    let region;
    if (parsedLat > 32.5) {
      region = { regionId: "north", regionName: "צפון" };
    } else if (parsedLat < 31.2) {
      region = { regionId: "south", regionName: "דרום" };
    } else {
      region = { regionId: "center", regionName: "מרכז" };
    }

    const responseBody = buildGuidelinesResponse(region);

    res.json(responseBody);
  });

  // לפי אזור ידני (north/center/south)
  app.get("/api/regions/:regionId/guidelines", (req, res) => {
    const { regionId } = req.params;

    const regions = {
      north: { regionId: "north", regionName: "צפון" },
      center: { regionId: "center", regionName: "מרכז" },
      south: { regionId: "south", regionName: "דרום" },
    };

    const region = regions[regionId];

    if (!region) {
      return res.status(404).json({ error: "Unknown region id" });
    }

    const responseBody = buildGuidelinesResponse(region);

    res.json(responseBody);
  });
}
