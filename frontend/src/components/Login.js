import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/lj-logo.jpg";

function Login({ setIsAuthenticated }) {

  const [username,setUsername] = useState("")
  const [password,setPassword] = useState("")
  const [error,setError] = useState("")

  const navigate = useNavigate()

  const handleSubmit=(e)=>{
    e.preventDefault()

    if(username==="admin" && password==="admin123"){
      setIsAuthenticated(true)
      navigate("/dashboard")
    }
    else{
      setError("Invalid Username or Password")
    }
  }

  const styles={

    page:{
      height:"100vh",
      display:"flex",
      alignItems:"center",
      justifyContent:"center",
      background:"#f4f6fb",
      fontFamily:"Poppins, sans-serif"
    },

    card:{
      width:"380px",
      background:"#fff",
      padding:"45px",
      borderRadius:"20px",
      textAlign:"center",
      boxShadow:"0 10px 35px rgba(0,0,0,0.15)",
      border:"1px solid #eee"
    },

    logo:{
      width:"80px",
      marginBottom:"10px"
    },

    title:{
      margin:"5px",
      fontSize:"24px",
      fontWeight:"600",
      color:"#333"
    },

    subtitle:{
      fontSize:"14px",
      color:"#777",
      marginBottom:"30px"
    },

    input:{
      width:"100%",
      padding:"12px",
      marginBottom:"18px",
      border:"1px solid #ddd",
      borderRadius:"6px",
     marginLeft:"-12px",
      fontSize:"14px",
      outline:"none"
    },

    button:{
      width:"100%",
      padding:"12px",
      background:"#4f46e5",
      color:"#fff",
      border:"none",
      borderRadius:"6px",
      fontSize:"16px",
      cursor:"pointer",
      transition:"0.3s"
    },

    error:{
      color:"red",
      fontSize:"13px",
      marginBottom:"10px"
    },

    hint:{
      marginTop:"18px",
      fontSize:"13px",
      color:"#666"
    }

  }

  return (

    <div style={styles.page}>

      <div style={styles.card}>

        <img src={logo} alt="LJ College" style={styles.logo}/>

        <h2 style={styles.title}>LJ College</h2>

        <p style={styles.subtitle}>
          Online Exam Group Generator
        </p>

        <form onSubmit={handleSubmit}>

          <input
          type="text"
          placeholder="Admin Username"
          value={username}
          onChange={(e)=>setUsername(e.target.value)}
          style={styles.input}
          required
          />

          <input
          type="password"
          placeholder="Admin Password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          style={styles.input}
          required
          />

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" style={styles.button}>
            Login
          </button>

        </form>

       

      </div>

    </div>
  )
}

export default Login