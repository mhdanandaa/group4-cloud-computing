import { useApp } from "./context/AppContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Vehicles from "./pages/Vehicles";
import Spareparts from "./pages/Spareparts";
import Transactions from "./pages/Transactions";
import ServiceHistory from "./pages/ServiceHistory";
import Architecture from "./pages/Architecture";
const P = {
  dashboard: Dashboard,
  customers: Customers,
  vehicles: Vehicles,
  spareparts: Spareparts,
  transactions: Transactions,
  history: ServiceHistory,
  architecture: Architecture,
};
export default function App() {
  const { user, page } = useApp();
  if (!user) return <Login />;
  const C = P[page];
  return (
    <Layout>
      <C />
    </Layout>
  );
}
