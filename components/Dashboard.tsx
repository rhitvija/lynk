import DashboardClient from "@/components/DashboardClient";

export default function Dashboard() {
  return (
    <section className="dashboard section" id="dashboard">
      <div className="section-heading">
        <div>
          <p className="eyebrow">YOUR LITTLE LINK HUB</p>
          <h2>
            Make it <em>short.</em>
          </h2>
        </div>

        <p>Paste a link, customise its ending and let LYNK do the rest.</p>
      </div>

      <div className="dashboard-container">
        <DashboardClient />
      </div>

      <p className="disclaimer">
        Links are saved to your Google account. Share them anywhere — public
        redirects work without signing in.
      </p>
    </section>
  );
}
