import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useDeviceFingerprint() {
  const [deviceId, setDeviceId] = useState<string>('');

  useEffect(() => {
    generateDeviceFingerprint();
  }, []);

  const generateDeviceFingerprint = async () => {
    const fingerprint = {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      colorDepth: screen.colorDepth,
      hardwareConcurrency: navigator.hardwareConcurrency,
    };

    const fingerprintString = JSON.stringify(fingerprint);
    const encoder = new TextEncoder();
    const data = encoder.encode(fingerprintString);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    setDeviceId(hashHex);
    return { deviceId: hashHex, deviceInfo: fingerprint };
  };

  const registerDevice = async (userId: string) => {
    const { deviceId: id, deviceInfo } = await generateDeviceFingerprint();
    
    try {
      const { error } = await supabase
        .from('device_fingerprints')
        .upsert({
          user_id: userId,
          device_id: id,
          device_info: deviceInfo,
          last_used: new Date().toISOString(),
          trusted: true,
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error registering device:', error);
      return false;
    }
  };

  const checkDeviceTrust = async (userId: string): Promise<boolean> => {
    const { deviceId: id } = await generateDeviceFingerprint();

    try {
      const { data, error } = await supabase
        .from('device_fingerprints')
        .select('trusted')
        .eq('user_id', userId)
        .eq('device_id', id)
        .maybeSingle();

      if (error) throw error;
      return data?.trusted || false;
    } catch (error) {
      console.error('Error checking device trust:', error);
      return false;
    }
  };

  return {
    deviceId,
    registerDevice,
    checkDeviceTrust,
  };
}
