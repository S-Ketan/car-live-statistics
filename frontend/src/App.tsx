
import './App.css';


import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import Header from './Components/Header';
import Footer from './Components/Footer';
import type { RouteObject } from "react-router-dom";
import type { FC } from "react";
import ProfileEditPage from './Pages/ProfileEditPage/ProfileEditPage';




const routes: RouteObject[] = [
  {
    path: "/",
    element: (
      <div>
        <Header />
        Home
        <Footer />
      </div>
    ),
  },
  {
    path: "/Profile",
    element: (
      <div >
        <Header />
        <ProfileEditPage />
        <Footer />
      </div>
    ),
  },
  
  {
    path: "*",
    element: (
      <div>
        <Header />
        <h1>Page Not Found</h1>
        <Footer />
      </div>
    ),
  },
];

const router = createBrowserRouter(routes);

const App: FC = () => {
  return <RouterProvider router={router} />;
};  

export default App;
