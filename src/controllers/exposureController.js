
const {
  calculateExposure,
} = require("../engines/exposureEngine");

const getExposure = async (req, res) => {
  try {
    const { asset } = req.params;

    if (!asset || !asset.trim()) {
      return res.status(400).json({
        success: false,
        message: "Asset name is required",
      });
    }

    const exposure = await calculateExposure(
      asset.trim().toUpperCase()
    );

    return res.status(200).json({
      success: true,
      message: "Exposure calculated successfully",
      data: exposure,
    });
  } catch (error) {
    console.error("Exposure Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to calculate exposure",
    });
  }
};

module.exports = {
  getExposure,
};
