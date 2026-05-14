const slugify = require("slugify");
function makeSlug(name){ return slugify(name || "team", {lower:true, strict:true}); }
function baseUrl(req){ return process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get("host")}`; }
function teamUrl(req,slug){ return `${baseUrl(req)}/teams/${slug}`; }
module.exports={makeSlug,teamUrl};
