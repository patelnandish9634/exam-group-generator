const express = require("express")
const router = express.Router()

const Subject = require("../models/Subject")

// GET SUBJECTS
router.get("/", async (req,res)=>{

    const subjects = await Subject.find()

    res.json(subjects)

})


// ADD SUBJECT
router.post("/", async (req,res)=>{

    const subject = new Subject(req.body)

    await subject.save()

    res.json(subject)

})


// UPDATE SUBJECT
router.put("/:id", async (req,res)=>{

    const updated = await Subject.findByIdAndUpdate(
        req.params.id,
        req.body,
        {new:true}
    )

    res.json(updated)

})


// DELETE SUBJECT
router.delete("/:id", async (req,res)=>{

    await Subject.findByIdAndDelete(req.params.id)

    res.json({message:"Deleted"})

})

module.exports = router