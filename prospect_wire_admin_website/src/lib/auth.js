const jwt = require("jsonwebtoken");
function sign(user) {
  return jwt.sign({ id:user.id, email:user.email, role:user.role, teamId:user.teamId }, process.env.JWT_SECRET || "dev-secret", { expiresIn:"7d" });
}
function requireAuth(req,res,next){
  const token=req.cookies.pw_token;
  if(!token) return res.redirect("/login");
  try { req.user=jwt.verify(token, process.env.JWT_SECRET || "dev-secret"); next(); }
  catch { return res.redirect("/login"); }
}
function requireOwner(req,res,next){
  if(req.user.role!=="SUPER_ADMIN") return res.status(403).send("Owner access only");
  next();
}
module.exports={sign,requireAuth,requireOwner};
