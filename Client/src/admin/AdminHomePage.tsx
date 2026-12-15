import { NavLink } from "react-router";


export const  AdminHomePage=()=> {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div className="flex flex-wrap gap-4">
        <NavLink to="/admin/collection" className="btn btn-primary btn-lg">
          Collection
        </NavLink>
        <NavLink to="/admin/manage-items" className="btn btn-secondary btn-lg">
          Add Items
        </NavLink>
      </div>
    </div>
  );
}
export default AdminHomePage