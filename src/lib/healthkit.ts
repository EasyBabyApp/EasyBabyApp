export interface HealthKitConfig {
  enabled: boolean;
  permissions: string[];
}

export interface FeedingHealthData {
  startDate: Date;
  endDate: Date;
  duration: number;
  notes?: string;
  type: 'breastfeeding' | 'bottle' | 'formula';
}

export interface HealthAPICapabilities {
  isAvailable: boolean;
  platform: 'ios' | 'android' | 'web';
  canWrite: boolean;
  canRead: boolean;
}

export async function getHealthAPICapabilities(): Promise<HealthAPICapabilities> {
  const userAgent = navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(userAgent);
  const isAndroid = /android/.test(userAgent);

  return {
    isAvailable: false,
    platform: isIOS ? 'ios' : isAndroid ? 'android' : 'web',
    canWrite: false,
    canRead: false,
  };
}

export async function requestHealthPermissions(): Promise<boolean> {
  const capabilities = await getHealthAPICapabilities();

  if (!capabilities.isAvailable) {
    console.warn('Health API not available on this platform');
    return false;
  }

  return false;
}

export async function writeToHealthKit(data: FeedingHealthData): Promise<boolean> {
  const capabilities = await getHealthAPICapabilities();

  if (!capabilities.isAvailable || !capabilities.canWrite) {
    console.warn('Cannot write to Health API');
    return false;
  }

  return false;
}

export async function readFromHealthKit(
  startDate: Date,
  endDate: Date
): Promise<FeedingHealthData[]> {
  const capabilities = await getHealthAPICapabilities();

  if (!capabilities.isAvailable || !capabilities.canRead) {
    console.warn('Cannot read from Health API');
    return [];
  }

  return [];
}

export interface FHIRResource {
  resourceType: string;
  id: string;
  meta?: {
    lastUpdated: string;
    profile?: string[];
  };
  [key: string]: any;
}

export function convertToFHIR(feedingData: any): FHIRResource {
  return {
    resourceType: 'Observation',
    id: feedingData.entry_id || 'unknown',
    meta: {
      lastUpdated: new Date().toISOString(),
      profile: ['http://hl7.org/fhir/StructureDefinition/Observation'],
    },
    status: 'final',
    category: [
      {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/observation-category',
            code: 'vital-signs',
            display: 'Vital Signs',
          },
        ],
      },
    ],
    code: {
      coding: [
        {
          system: 'http://loinc.org',
          code: '69444-5',
          display: 'Infant feeding method',
        },
      ],
      text: 'Feeding Session',
    },
    effectivePeriod: {
      start: feedingData.start_time,
      end: feedingData.end_time,
    },
    valueString: feedingData.notes || 'Feeding session',
  };
}

export function exportToFHIRBundle(feedingEntries: any[]): any {
  return {
    resourceType: 'Bundle',
    type: 'collection',
    entry: feedingEntries.map(entry => ({
      fullUrl: `urn:uuid:${entry.entry_id}`,
      resource: convertToFHIR(entry),
    })),
  };
}
