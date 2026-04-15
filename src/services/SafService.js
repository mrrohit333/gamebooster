import {NativeModules} from 'react-native';

const {SafManagerModule} = NativeModules;

class SafService {
  /**
   * Check if the app currently has persisted write access to a game's Android/data folder
   */
  static async hasDirectoryAccess(packageName) {
    try {
      return await SafManagerModule.hasDirectoryAccess(packageName);
    } catch (e) {
      console.warn('SAF Check Error:', e);
      return false;
    }
  }

  /**
   * Launch the Android Storage Access Framework picker for a specific folder
   */
  static async requestDirectoryAccess(packageName) {
    try {
      return await SafManagerModule.requestDirectoryAccess(packageName);
    } catch (e) {
      console.warn('SAF Request Error:', e);
      return false;
    }
  }

  /**
   * Attempt to construct or modify the UserCustom.ini file inside the game's folder
   */
  static async applyFpsPatch(packageName, fpsMode) {
    try {
      if (!fpsMode) return false;
      const fpsInt = parseInt(fpsMode, 10);
      if (isNaN(fpsInt)) return false;

      const result = await SafManagerModule.applyFpsPatch(packageName, fpsInt);
      console.log('FPS Patch applied:', result);
      return true;
    } catch (e) {
      console.error('FPS Patch Error:', e);
      return false;
    }
  }
}

export default SafService;
