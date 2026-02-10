MDM Sample Frontend
A React application for Master Data Management with dashboard and user management features.
Project Structure
MDM_SAMPLE/
├── src/
│   ├── components/
│   │   ├── data/
│   │   │   ├── mockDatasets.js
│   │   │   └── mockRecords.js
│   │   ├── Dashboard.jsx
│   │   ├── DatasetSelection.jsx
│   │   ├── ErrorRecords.jsx
│   │   ├── FixError.jsx
│   │   ├── Login.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── Reports.jsx
│   │   └── UserRoles.jsx
│   ├── primitives/
│   ├── styles/
│   ├── App.css
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── vite.config.js



# Apply the process

1. npm create vite@latest
2. npm install
3. change the package.json for start instead of dev
4. npm install
5. npm start


# Before start reactjs project, first needs to be installed Node.js in your local system

Node.js (version 16 or higher)
npm install 


# Kindly use npm install and then enter the name of package.

npm install react (19.1.1)
react-dom (19.1.1)
react-router-dom (7.9.1)
lucide-react (0.544.0)
recharts (3.2.1)
 
Development Dependencies:

 
@vitejs/plugin-react (5.0.3)
eslint (9.36.0)
autoprefixer (10.4.21)

 
npm install

# Start development
npm start 

react (19.1.1)
react-dom (19.1.1)
react-router-dom (7.9.1)
lucide-react (0.544.0)
recharts (3.2.1)
 
Development Dependencies:

vite (7.1.7)
@vitejs/plugin-react (5.0.3)
eslint (9.36.0)
autoprefixer (10.4.21)

 

Development

Make changes to files in src/ folder
Development server will automatically reload
Check browser at http://localhost:5173

Common Commands

 
 
Troubleshooting
If you have issues:

Delete node_modules and package-lock.json
Run npm install again
Make sure Node.js version is 16 or higher