const bcrypt=require("bcryptjs");const prisma=require("../src/lib/prisma");
async function main(){
 const pass=await bcrypt.hash("password123",10);
 await prisma.user.upsert({where:{email:"owner@prospectwire.local"},update:{},create:{email:"owner@prospectwire.local",password:pass,name:"Owner",role:"SUPER_ADMIN"}});
 const team=await prisma.team.upsert({where:{slug:"newport-greyhounds"},update:{},create:{name:"Newport Greyhounds",school:"Newport High School",slug:"newport-greyhounds",publicUrl:"http://localhost:4000/teams/newport-greyhounds",city:"Newport",state:"Arkansas",sport:"Football",mascot:"Greyhounds",primaryColor:"#111111",secondaryColor:"#f97316",accentColor:"#b6ff00",tagline:"Recruiting attention is rising.",about:"A live recruiting landing page for the Newport Greyhounds.",isPublished:true}});
 const cpass=await bcrypt.hash("coach123",10);
 await prisma.user.upsert({where:{email:"coach@newport.local"},update:{},create:{email:"coach@newport.local",password:cpass,name:"Newport Coach",role:"COACH_ADMIN",teamId:team.id}});
 await prisma.player.create({data:{teamId:team.id,firstName:"Example",lastName:"Athlete",slug:"example-athlete",position:"ATH",classYear:"2027",hometown:"Newport, Arkansas",hudlUrl:"https://hudl.com",bio:"Dynamic athlete gaining recruiting attention.",isFeatured:true}});
 console.log("Owner: owner@prospectwire.local / password123");
 console.log("Coach: coach@newport.local / coach123");
}
main().finally(()=>prisma.$disconnect());
