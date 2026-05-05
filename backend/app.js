const express= require("express")
const cors = require("cors")
const bodyparser=require("body-parser")
const app=express()
const db= require("./db")
const Studentapi = require("./routes/studentsapi")
const subjectRoutes = require("./routes/subjectRoutes")
const roomapi = require("./routes/roomapi")
const examRoutes = require("./routes/examapi")

app.use(express.json())
app.use(cors())
app.use(bodyparser.json())

app.use("/api/students",Studentapi)
app.use("/api/subjects",subjectRoutes)
app.use("/api/rooms",roomapi)
app.use('/api/exams', examRoutes);

const port =5000||process.env.PORT

app.listen(port,()=>{
console.log(`connected ${port}`)
})

