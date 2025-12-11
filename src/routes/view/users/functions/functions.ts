import {registerUser} from '@routes/view/users/functions/crud/registerUser.view';
import {userLogin} from '@routes/view/users/functions/crud/login.view';
import {GetUserData} from '@routes/view/users/functions/crud/getUserData.view';
import {userUploadResume} from '@routes/view/users/functions/crud/uploadResume.view';

export const userViewerFunctions = {
  registerUser,
  userLogin,
  GetUserData,
  userUploadResume
};
