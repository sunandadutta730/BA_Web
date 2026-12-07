function initials(name = "") {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U";
}

export default function ManageUsers({ users, loading }) {
  return (
    <main className="mx-auto max-w-[1348px] px-5 pb-14 pt-10 sm:px-8 sm:pt-11">
      <div className="mb-7">
        <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.025em]">Customers</h1>
        <p className="mt-2 text-sm text-[#77746e]">Customer accounts created in your store.</p>
      </div>
      <div className="mb-5 border border-[#e1ded6] bg-white px-5 py-4">
        <p className="text-[11px] uppercase tracking-[0.08em] text-[#77746e]">Customers</p>
        <p className="mt-1 text-[27px] font-semibold leading-8 tabular-nums">{users.length}</p>
      </div>
      {loading ? <p className="py-10 text-center text-sm text-[#77746e]">Loading customers…</p> : (
        <div className="overflow-x-auto border border-[#e1ded6] bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead><tr className="h-12 border-b border-[#e1ded6] text-[11px] uppercase tracking-[0.08em] text-[#77746e]"><th scope="col" className="px-5 font-medium">Customer</th><th scope="col" className="px-4 font-medium">Email</th><th scope="col" className="px-4 font-medium">Account type</th><th scope="col" className="px-4 font-medium">Joined</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="h-[72px] border-b border-[#e1ded6] last:border-b-0">
                  <th scope="row" className="px-5 font-medium"><span className="flex items-center gap-3"><span className="grid size-10 place-items-center bg-[#e8ece5] text-xs text-[#314b3d]">{initials(user.full_name)}</span><span className="text-sm">{user.full_name || "Customer"}</span></span></th>
                  <td className="px-4 text-sm text-[#5e5b55]">{user.email}</td>
                  <td className="px-4 text-xs capitalize">{user.role}</td>
                  <td className="px-4 text-xs text-[#77746e]">{new Date(user.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                </tr>
              ))}
              {!users.length && <tr><td colSpan="4" className="px-5 py-12 text-center text-sm text-[#77746e]">No customer accounts yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
