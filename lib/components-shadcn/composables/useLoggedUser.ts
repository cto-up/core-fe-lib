import { useUserStore } from "../../stores/user-store";
import { userPictureURL } from "./userPicture";

export default function useLoggedUser() {
  const getUserPictureURL = () => {
    const userStore = useUserStore();
    const user = userStore.getUser;
    if (!user) return "";
    return userPictureURL(user.id);
  };

  return { getUserPictureURL };
}
