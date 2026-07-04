export default function Topbar() {
  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="topbar">
      <h3>SLR Metaliks Safety System</h3>
      <button onClick={logout}>Logout</button>
    </div>
  );
}