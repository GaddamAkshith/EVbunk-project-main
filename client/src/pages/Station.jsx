import { useAuth } from "../contexts/AuthContext";
import { ROLES } from "../helpers/constants";
import UserStationDetails from "./UserStationDetails";
import ProviderStationDetails from "./ProviderStationDetails";
import NotFound from "./NotFound";
import AdminStationDetails from "./AdminStationDetails";

const Station = () => {
  const { mongoUser, loading } = useAuth();

  if (loading || !mongoUser) return <div>Loading...</div>;

  let DashboardComponent;

  switch (mongoUser.role) {
    case ROLES.PROVIDER:
      DashboardComponent = <ProviderStationDetails />;
      break;
    case ROLES.ADMIN:
      DashboardComponent = <AdminStationDetails />;
      break;
    case ROLES.USER:
      DashboardComponent = <UserStationDetails />;
      break;
    default:
      return <NotFound />;
  }

  return <>{DashboardComponent}</>;
};

export default Station;
