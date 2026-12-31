import{createRoot}from'react-dom/client';import{SaltProvider}from'@salt-ds/core';
import'@salt-ds/theme/index.css';import'@salt-ds/theme/css/theme-next.css';
import'./fonts.css';
import'./app.css';import App from'./App.jsx';
createRoot(document.getElementById('root')).render(<SaltProvider density="medium" mode="light"><App/></SaltProvider>);
