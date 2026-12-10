// Tells the page whether the AI (smart check) is available on this deployment.
module.exports = (req, res) => res.status(200).json({ ai: !!process.env.GEMINI_API_KEY });
