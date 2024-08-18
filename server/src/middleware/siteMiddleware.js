const prisma = require("../models/prisma");

module.exports.getSiteIdBySiteApiKey = async (req, res, next) => {
  const siteApiKey = req.headers["site-api-key"];

  if (!siteApiKey) {
    return res.status(400).json({ error: "Site API key is required" });
  }

  try {
    const site = await prisma.um_site.findFirst({
      where: { site_api_key: siteApiKey },
    });

    if (!site) {
      return res.status(404).json({ error: "Invalid Site API key" });
    }
    console.log("testing: " + site_api_key);
    res.locals.site_id = site.site_id;
    console.log(res.locals.site_id);
    next();
  } catch (error) {
    console.error("Error retrieving site by API key:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Middleware to check if functionality is available for the site
// Checks the site api key in the process
module.exports.siteServiceAvailability = async (req, res, next) => {
  try {
    const siteApiKey = req.headers["site-api-key"];
    const endpointUrl = req.url;
    const httpMethod = req.method.toUpperCase(); // eg: GET

    //const endpointUrl = "/api/report/usage"; Test
    console.log("API Key:", siteApiKey);
    console.log("Endpoint URL:", endpointUrl);
    console.log("HTTP Method:", httpMethod);

    // Check if the API key is present
    if (!siteApiKey) {
      return res
        .status(403)
        .json({ message: "Missing API key in Request Header." });
    }

    // Call the function to validate the provided Site API key and check if the setting is enabled
    const result = await prisma.$queryRaw`
          CALL validate_and_check_availability(${siteApiKey}::text, ${endpointUrl}::text, ${httpMethod}::text, false)
      `;

    console.log(result);
    // [ { is_valid: true } ]
    if (result[0].is_valid) {
      // If validation is successful, get the siteId using the API key
      const site = await prisma.um_site.findFirst({
        where: { site_api_key: siteApiKey },
        select: { site_id: true },
      });

      if (!site) {
        return res
          .status(403)
          .json({ message: "Site not found for the provided API key." });
      }

      // site: {"siteId":16}
      req.site_id = site.site_id; // Attach siteId to the req object
      next();
    } else {
      res
        .status(403)
        .json({ message: "Invalid request or functionality not available." });
    }
  } catch (error) {
    console.error("Error in siteServiceAvailability middleware:", error);

    if (error.code === "P0001") {
      // Exception raised by RAISE EXCEPTION
      return res.status(403).json({ message: error.message });
    }

    res.status(500).json({ message: "Internal server error." });
  }
};

// Middleware check if the site api key in req header (Site 1 - AuthINC) is correct
module.exports.authINCApiKey = async (req, res, next) => {
  try {
    const siteAPIKey = await prisma.um_site.findFirst({
      where: { site_id: 1 },
      select: { site_api_key: true },
    });
    if (req.headers["site-api-key"] != siteAPIKey.site_api_key) {
      return res.status(403).json({ message: "Invalid site API key!" });
    } else {
      next();
    }
  } catch (error) {
    console.error("Error in authINCApiKey middleware:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
