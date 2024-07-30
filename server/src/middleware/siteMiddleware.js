const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Middleware to check API service availability
module.exports.checkApiServiceAvailability = async (req, res, next) => {
  try {
    const siteApiKey = req.headers["site-api-key"];
    const endpointUrl = req.url;
    const httpMethod = req.method.toLowerCase();

    if (!siteApiKey) {
      return res.status(400).json({ message: "Site API key is required" });
    }

    // Check if the site exists
    const site = await prisma.um_site.findUnique({
      where: { site_api_key: siteApiKey },
    });

    if (!site) {
      return res.status(404).json({ message: "Site not found" });
    }

    // Check if the functionality exists for the given endpoint URL and HTTP method
    const func = await prisma.um_functionalities.findFirst({
      where: {
        endpoint_url: endpointUrl,
        method: httpMethod,
      },
    });

    if (!func) {
      return res.status(404).json({ message: "API service not found" });
    }

    // Check if the functionality is enabled for the site
    const siteSetting = await prisma.um_site_setting.findUnique({
      where: {
        funcId_siteId: {
          funcId: func.func_id,
          siteId: site.site_id,
        },
      },
    });

    if (!siteSetting || !siteSetting.is_enabled) {
      return res.status(403).json({ message: "API service is not enabled for this site" });
    }

    next();
  } catch (error) {
    console.error("Error checking API service availability:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Middleware to retrieve the Site ID based on Site API key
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

    res.locals.siteId = site.site_id;
    //console.log(site.siteId);
    next();
  } catch (error) {
    console.error("Error retrieving site by API key:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
