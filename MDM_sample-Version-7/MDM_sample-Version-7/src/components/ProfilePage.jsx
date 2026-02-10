import React from "react";
import Card from "../primitives/Card.jsx";
 

export default function ProfilePage({ user }) {
  return (
    <Card>
   
        <h3 className="profile-title">Profile</h3>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Role:</strong> Data Editor</p>
        <p><strong>Joined:</strong> Sept 2025</p>
  
    </Card>
  );
}
