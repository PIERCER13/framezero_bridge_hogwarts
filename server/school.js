// Open Wizarding RP 2d2ff8b. A política retorna um novo perfil, sem gravar dados do aluno.
const school=require("../vendor/school")
const {authorizeSession}=require("../vendor/session-guard")
module.exports=function(core){
 const reader={
   read(id){
     const s=core?.sessions?.get(id)
     return s?.character ? {accountId:s.account.id,characterId:s.character.id,generation:s.sessionId,trust:s.principal.trust}:null
   },
   hasCapability:(id,key)=>core.groups.has(id,key)
 }
 return {
   newStudent:(characterId,house)=>school.sortStudent(school.createStudent(characterId),house),
   async teach(teacher,student,id,lessons){
      const policy=school.compileCurriculum(lessons)
      const first=await authorizeSession(teacher.id,"school.teach",reader)
      const capabilities=["school.teach"]
      if(policy.lessons.find(l=>l.id===id)?.restricted){
        const next=await authorizeSession(teacher.id,"school.teach.restricted",reader)
        if(first.generation!==next.generation||first.characterId!==next.characterId||first.accountId!==next.accountId)throw Error("SESSION_CHANGED")
        capabilities.push("school.teach.restricted")
      }
      return school.completeLesson(student,id,{verified:true,capabilities},policy)
   },
 }
}
