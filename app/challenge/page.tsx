import Breadcrumb from "@/components/Breadcrumb";
import ChallengeComponent from "@/components/ChallengeComponent";

export default function ChallengePage() {
  return (
    <div>
      <Breadcrumb pathKey="/challenge" />
      <ChallengeComponent />
    </div>
  );
}
