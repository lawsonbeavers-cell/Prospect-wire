const express = require("express");
const prisma = require("../lib/prisma");
const router = express.Router();

router.get("/teams/:slug", async (req,res)=>{
  const team=await prisma.team.findUnique({where:{slug:req.params.slug},include:{players:{where:{isPublished:true},include:{offers:true,stats:true},orderBy:[{isFeatured:"desc"},{lastName:"asc"}]}}});
  if(!team || !team.isPublished) return res.status(404).send("Team page not found");
  res.render("public_team",{team});
});
router.get("/teams/:teamSlug/players/:playerSlug", async (req,res)=>{
  const player=await prisma.player.findFirst({where:{slug:req.params.playerSlug,isPublished:true,team:{slug:req.params.teamSlug,isPublished:true}},include:{team:true,offers:true,stats:true}});
  if(!player) return res.status(404).send("Player not found");
  res.render("public_player",{player});
});
module.exports = router;
