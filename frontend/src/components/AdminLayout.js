import React from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function AdminLayout({ children }) {

  const styles = {
    layout:{
      display:"flex",
      height:"100vh",
      fontFamily:"Poppins, sans-serif",
      background:"#f4f6fb"
    },
    content:{
      flex:1,
      display:"flex",
      flexDirection:"column"
    },
    main:{
      padding:"30px",
      overflowY:"auto"
    }
  }

  return (

    <div style={styles.layout}>

      <Sidebar/>

      <div style={styles.content}>

        <Topbar/>

        <div style={styles.main}>
          {children}
        </div>

      </div>

    </div>

  )
}

export default AdminLayout