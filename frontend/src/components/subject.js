
import React, { useEffect, useState } from "react"
import axios from "axios"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

function Subject(){

const [subjects,setSubjects] = useState([])
const [search,setSearch] = useState("")
const [showModal,setShowModal] = useState(false)
const [editId,setEditId] = useState(null)

const courses = ["B.Tech","M.Tech","BCA","MCA"]
const departments = ["Computer Science","Electronics","Mechanical","IT"]
const semesters = ["1","2","3","4","5","6","7","8"]

const [formData,setFormData] = useState({
code:"",
name:"",
course:"",
semester:"",
department:"",
status:"Active"
})



// FETCH SUBJECTS
const fetchSubjects = async()=>{

try{

const res = await axios.get("http://localhost:5000/api/subjects")

setSubjects(res.data)

}catch(err){

toast.error("Failed to load subjects")

}

}

useEffect(()=>{
fetchSubjects()
},[])



// HANDLE INPUT CHANGE
const handleChange=(e)=>{
setFormData({
...formData,
[e.target.name]:e.target.value
})
}



// OPEN ADD MODAL
const openAddModal=()=>{
setEditId(null)

setFormData({
code:"",
name:"",
course:"",
semester:"",
department:"",
status:"Active"
})

setShowModal(true)
}



// CLOSE MODAL
const closeModal=()=>{
setShowModal(false)

setFormData({
code:"",
name:"",
course:"",
semester:"",
department:"",
status:"Active"
})

setEditId(null)
}



// SAVE SUBJECT
const saveSubject = async()=>{

try{

if(editId){

await axios.put(
`http://localhost:5000/api/subjects/${editId}`,
formData
)

toast.success("Subject updated successfully")

}else{

await axios.post(
"http://localhost:5000/api/subjects",
formData
)

toast.success("Subject added successfully")

}

fetchSubjects()

setShowModal(false)

}catch(err){

toast.error("Something went wrong")

}

}



// EDIT SUBJECT
const editSubject=(sub)=>{

setEditId(sub._id)

setFormData({
code:sub.code,
name:sub.name,
course:sub.course,
semester:sub.semester,
department:sub.department,
status:sub.status
})

setShowModal(true)

}



// DELETE SUBJECT
const deleteSubject = async(id)=>{

if(!window.confirm("Are you sure you want to delete this subject?")) return

try{

await axios.delete(`http://localhost:5000/api/subjects/${id}`)

toast.error("Subject deleted")

fetchSubjects()

}catch(err){

toast.error("Delete failed")

}

}



// TOGGLE STATUS
const toggleStatus = async(sub)=>{

try{

const newStatus = sub.status==="Active" ? "Inactive" : "Active"

await axios.put(`http://localhost:5000/api/subjects/${sub._id}`,{
...sub,
status:newStatus
})

toast.info("Status updated")

fetchSubjects()

}catch(err){

toast.error("Status update failed")

}

}



// SEARCH FILTER
const filteredSubjects = subjects.filter(s =>
s.name.toLowerCase().includes(search.toLowerCase()) ||
s.code.toLowerCase().includes(search.toLowerCase())
)



// STYLES
const styles={

page:{padding:"30px"},

card:{
background:"#fff",
padding:"25px",
borderRadius:"12px",
boxShadow:"0 5px 20px rgba(0,0,0,0.08)"
},

header:{
display:"flex",
justifyContent:"space-between",
alignItems:"center",
marginBottom:"20px"
},

title:{
fontSize:"22px",
fontWeight:"600"
},

searchBox:{
padding:"10px",
border:"1px solid #ddd",
borderRadius:"6px",
width:"240px"
},

addBtn:{
background:"#4f46e5",
color:"#fff",
border:"none",
padding:"10px 16px",
borderRadius:"6px",
cursor:"pointer"
},

cancelBtn:{
background:"#9ca3af",
color:"#fff",
border:"none",
padding:"10px 16px",
borderRadius:"6px",
cursor:"pointer"
},

table:{
width:"100%",
borderCollapse:"collapse"
},

th:{
textAlign:"left",
padding:"12px",
background:"#f3f4f6"
},

td:{
padding:"12px",
borderBottom:"1px solid #eee"
},

badgeActive:{
background:"#dcfce7",
color:"#166534",
padding:"5px 12px",
borderRadius:"20px",
cursor:"pointer",
fontSize:"12px"
},

badgeInactive:{
background:"#fee2e2",
color:"#991b1b",
padding:"5px 12px",
borderRadius:"20px",
cursor:"pointer",
fontSize:"12px"
},

editBtn:{
background:"#3b82f6",
color:"#fff",
border:"none",
padding:"6px 10px",
marginRight:"6px",
borderRadius:"4px",
cursor:"pointer"
},

deleteBtn:{
background:"#ef4444",
color:"#fff",
border:"none",
padding:"6px 10px",
borderRadius:"4px",
cursor:"pointer"
},

modalOverlay:{
position:"fixed",
top:0,
left:0,
width:"100vw",
height:"100vh",
background:"rgba(0,0,0,0.5)",
display:"flex",
alignItems:"center",
justifyContent:"center",
zIndex:9999
},

modal:{
background:"#fff",
padding:"25px",
borderRadius:"10px",
width:"360px"
},

input:{
width:"100%",
padding:"10px",
marginBottom:"10px",
border:"1px solid #ddd",
borderRadius:"6px"
},

btnGroup:{
display:"flex",
gap:"10px"
}

}



return(

<div style={styles.page}>

<div style={styles.card}>

<div style={styles.header}>

<div style={styles.title}>Subjects</div>

<div style={{display:"flex",gap:"10px"}}>

<input
placeholder="Search subject..."
value={search}
onChange={(e)=>setSearch(e.target.value)}
style={styles.searchBox}
/>

<button
onClick={openAddModal}
style={styles.addBtn}
>
+ Add Subject
</button>

</div>

</div>



<table style={styles.table}>

<thead>

<tr>

<th style={styles.th}>Code</th>
<th style={styles.th}>Subject</th>
<th style={styles.th}>Course</th>
<th style={styles.th}>Semester</th>
<th style={styles.th}>Department</th>
<th style={styles.th}>Status</th>
<th style={styles.th}>Actions</th>

</tr>

</thead>

<tbody>

{filteredSubjects.map(sub=>(

<tr key={sub._id}>

<td style={styles.td}>{sub.code}</td>
<td style={styles.td}>{sub.name}</td>
<td style={styles.td}>{sub.course}</td>
<td style={styles.td}>{sub.semester}</td>
<td style={styles.td}>{sub.department}</td>

<td style={styles.td}>
<span
onClick={()=>toggleStatus(sub)}
style={sub.status==="Active"
?styles.badgeActive
:styles.badgeInactive}
>
{sub.status}
</span>
</td>

<td style={styles.td}>

<button
onClick={()=>editSubject(sub)}
style={styles.editBtn}
>
Edit
</button>

<button
onClick={()=>deleteSubject(sub._id)}
style={styles.deleteBtn}
>
Delete
</button>

</td>

</tr>

))}

</tbody>

</table>

</div>



{showModal &&(

<div style={styles.modalOverlay}>

<div style={styles.modal}>

<h3>{editId ? "Edit Subject":"Add Subject"}</h3>

<input
name="code"
placeholder="Subject Code"
value={formData.code}
onChange={handleChange}
style={styles.input}
/>

<input
name="name"
placeholder="Subject Name"
value={formData.name}
onChange={handleChange}
style={styles.input}
/>

<select
name="course"
value={formData.course}
onChange={handleChange}
style={styles.input}
>

<option value="">Select Course</option>

{courses.map(c=>(
<option key={c} value={c}>{c}</option>
))}

</select>

<select
name="semester"
value={formData.semester}
onChange={handleChange}
style={styles.input}
>

<option value="">Select Semester</option>

{semesters.map(s=>(
<option key={s} value={s}>{s}</option>
))}

</select>

<select
name="department"
value={formData.department}
onChange={handleChange}
style={styles.input}
>

<option value="">Select Department</option>

{departments.map(d=>(
<option key={d} value={d}>{d}</option>
))}

</select>


<div style={styles.btnGroup}>

<button
onClick={saveSubject}
style={styles.addBtn}
>
Save
</button>

<button
onClick={closeModal}
style={styles.cancelBtn}
>
Cancel
</button>

</div>

</div>

</div>

)}

<ToastContainer position="top-right" autoClose={2000}/>

</div>

)

}

export default Subject

