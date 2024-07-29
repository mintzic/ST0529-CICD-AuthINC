import Navbar from "./Navbar";
import style from "../styles/home.module.css";

const Home = () => {
  return (
    <>
      <Navbar />
      <h1 className={[style["font-bold"], style["size-5"]].join(" ")}>Home</h1>
      <p className={style["font-medium"]}>Welcome to Home page</p>
    </>
  );
};

export default Home;
