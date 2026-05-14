const express = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");
const { sign, requireAuth, requireOwner } = require("../lib/auth");
const { makeSlug, teamUrl } = require("../lib/helpers");
const router = express.Router();

function canEdit(user, teamId){ return user.role === "SUPER_ADMIN" || user.teamId === teamId; }

router.get("/", (req,res)=>res.redirect("/admin"));

router.get("/login",(req,res)=>res.render("login",{error:null}));
router.post("/login", async (req,res)=>{
  const user = await prisma.user.findUnique({ where:{email:req.body.email} });
  if(!user) return res.render("login",{error:"Invalid login"});
  const ok = await bcrypt.compare(req.body.password,user.password);
  if(!ok) return res.render("login",{error:"Invalid login"});
  res.cookie("pw_token", sign(user), { httpOnly:true });
  res.redirect("/admin");
});
router.post("/logout",(req,res)=>{res.clearCookie("pw_token");res.redirect("/login");});

router.get("/admin", requireAuth, async (req,res)=>{
  const where = req.user.role==="SUPER_ADMIN" ? {} : { id:req.user.teamId };
  const teams = await prisma.team.findMany({ where, include:{ _count:{select:{players:true}} }, orderBy:{createdAt:"desc"} });
  const players = await prisma.player.count({ where: req.user.role==="SUPER_ADMIN" ? {} : { teamId:req.user.teamId } });
  res.render("admin",{user:req.user,teams,players});
});

router.get("/admin/teams/new", requireAuth, requireOwner, (req,res)=>res.render("team_form",{team:null}));
router.post("/admin/teams", requireAuth, requireOwner, async (req,res)=>{
  const d=req.body;
  const slug = makeSlug(d.slug || d.school || d.name);
  const team = await prisma.team.create({ data:{
    name:d.name || d.school, school:d.school || d.name, slug, publicUrl:teamUrl(req,slug),
    city:d.city, state:d.state||"Arkansas", sport:d.sport||"Football", mascot:d.mascot,
    headCoach:d.headCoach, coachEmail:d.coachEmail, logoUrl:d.logoUrl, bannerUrl:d.bannerUrl,
    primaryColor:d.primaryColor||"#111111", secondaryColor:d.secondaryColor||"#FFFFFF",
    accentColor:d.accentColor||"#B6FF00", textColor:d.textColor||"#FFFFFF",
    tagline:d.tagline, about:d.about, scheduleUrl:d.scheduleUrl, hudlTeamUrl:d.hudlTeamUrl,
    isPublished:d.isPublished==="on"
  }});
  res.redirect(`/admin/teams/${team.id}`);
});

router.get("/admin/teams/:id", requireAuth, async (req,res)=>{
  const team=await prisma.team.findUnique({ where:{id:req.params.id}, include:{ players:{include:{offers:true,stats:true}, orderBy:{lastName:"asc"}}, admins:true }});
  if(!team) return res.status(404).send("Team not found");
  if(!canEdit(req.user,team.id)) return res.status(403).send("No access");
  res.render("team_detail",{user:req.user,team});
});

router.get("/admin/teams/:id/edit", requireAuth, async (req,res)=>{
  const team=await prisma.team.findUnique({ where:{id:req.params.id} });
  if(!team) return res.status(404).send("Team not found");
  if(!canEdit(req.user,team.id)) return res.status(403).send("No access");
  res.render("team_form",{team});
});
router.post("/admin/teams/:id", requireAuth, async (req,res)=>{
  const old=await prisma.team.findUnique({ where:{id:req.params.id} });
  if(!old) return res.status(404).send("Team not found");
  if(!canEdit(req.user,old.id)) return res.status(403).send("No access");
  const d=req.body;
  await prisma.team.update({ where:{id:req.params.id}, data:{
    name:d.name, school:d.school, city:d.city, state:d.state, sport:d.sport, mascot:d.mascot,
    headCoach:d.headCoach, coachEmail:d.coachEmail, logoUrl:d.logoUrl, bannerUrl:d.bannerUrl,
    primaryColor:d.primaryColor, secondaryColor:d.secondaryColor, accentColor:d.accentColor, textColor:d.textColor,
    tagline:d.tagline, about:d.about, scheduleUrl:d.scheduleUrl, hudlTeamUrl:d.hudlTeamUrl,
    isPublished:d.isPublished==="on"
  }});
  res.redirect(`/admin/teams/${req.params.id}`);
});

router.get("/admin/teams/:teamId/players/new", requireAuth, async (req,res)=>{
  const team=await prisma.team.findUnique({where:{id:req.params.teamId}});
  if(!team || !canEdit(req.user,team.id)) return res.status(403).send("No access");
  res.render("player_form",{team,player:null});
});
router.post("/admin/teams/:teamId/players", requireAuth, async (req,res)=>{
  const team=await prisma.team.findUnique({where:{id:req.params.teamId}});
  if(!team || !canEdit(req.user,team.id)) return res.status(403).send("No access");
  const d=req.body; const slug=makeSlug(`${d.firstName}-${d.lastName}`);
  const player=await prisma.player.create({data:{
    teamId:team.id, firstName:d.firstName, lastName:d.lastName, slug, position:d.position, classYear:d.classYear,
    hometown:d.hometown, jersey:d.jersey, gpa:d.gpa, email:d.email, phone:d.phone, xHandle:d.xHandle,
    instagram:d.instagram, hudlUrl:d.hudlUrl, photoUrl:d.photoUrl, bio:d.bio,
    isFeatured:d.isFeatured==="on", isPublished:d.isPublished!=="off"
  }});
  res.redirect(`/admin/players/${player.id}`);
});

router.get("/admin/players/:id", requireAuth, async (req,res)=>{
  const player=await prisma.player.findUnique({where:{id:req.params.id},include:{team:true,offers:true,stats:true}});
  if(!player || !canEdit(req.user,player.teamId)) return res.status(403).send("No access");
  res.render("player_detail",{player});
});
router.get("/admin/players/:id/edit", requireAuth, async (req,res)=>{
  const player=await prisma.player.findUnique({where:{id:req.params.id},include:{team:true}});
  if(!player || !canEdit(req.user,player.teamId)) return res.status(403).send("No access");
  res.render("player_form",{team:player.team,player});
});
router.post("/admin/players/:id", requireAuth, async (req,res)=>{
  const player=await prisma.player.findUnique({where:{id:req.params.id}});
  if(!player || !canEdit(req.user,player.teamId)) return res.status(403).send("No access");
  const d=req.body;
  await prisma.player.update({where:{id:req.params.id},data:{
    firstName:d.firstName,lastName:d.lastName,position:d.position,classYear:d.classYear,hometown:d.hometown,jersey:d.jersey,
    gpa:d.gpa,email:d.email,phone:d.phone,xHandle:d.xHandle,instagram:d.instagram,hudlUrl:d.hudlUrl,photoUrl:d.photoUrl,bio:d.bio,
    isFeatured:d.isFeatured==="on",isPublished:d.isPublished==="on"
  }});
  res.redirect(`/admin/players/${req.params.id}`);
});

router.post("/admin/players/:id/offers", requireAuth, async (req,res)=>{
  const player=await prisma.player.findUnique({where:{id:req.params.id}});
  if(!player || !canEdit(req.user,player.teamId)) return res.status(403).send("No access");
  await prisma.offer.create({data:{playerId:player.id,school:req.body.school,logoUrl:req.body.logoUrl,date:req.body.date}});
  res.redirect(`/admin/players/${player.id}`);
});
router.post("/admin/offers/:id/delete", requireAuth, async (req,res)=>{
  const offer=await prisma.offer.findUnique({where:{id:req.params.id},include:{player:true}});
  if(!offer || !canEdit(req.user,offer.player.teamId)) return res.status(403).send("No access");
  await prisma.offer.delete({where:{id:offer.id}});
  res.redirect(`/admin/players/${offer.playerId}`);
});
router.post("/admin/players/:id/stats", requireAuth, async (req,res)=>{
  const player=await prisma.player.findUnique({where:{id:req.params.id}});
  if(!player || !canEdit(req.user,player.teamId)) return res.status(403).send("No access");
  await prisma.stat.create({data:{playerId:player.id,label:req.body.label,value:req.body.value}});
  res.redirect(`/admin/players/${player.id}`);
});

router.get("/admin/teams/:teamId/coaches/new", requireAuth, requireOwner, async (req,res)=>{
  const team=await prisma.team.findUnique({where:{id:req.params.teamId}});
  res.render("coach_form",{team,error:null});
});
router.post("/admin/teams/:teamId/coaches", requireAuth, requireOwner, async (req,res)=>{
  const hashed=await bcrypt.hash(req.body.password,10);
  await prisma.user.create({data:{email:req.body.email,password:hashed,name:req.body.name,role:"COACH_ADMIN",teamId:req.params.teamId}});
  res.redirect(`/admin/teams/${req.params.teamId}`);
});

module.exports = router;
