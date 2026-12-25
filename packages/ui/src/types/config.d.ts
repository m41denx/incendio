export type LxdConfigPair = Record<string, string | undefined>;

export type ConfigField = LxdConfigOption & {
  category: string;
  default: string;
  key: string;
};

export interface LxdConfigOption {
  default?: string;
  defaultdesc?: string;
  longdesc?: string;
  scope?: "global" | "local";
  shortdesc?: string;
  type: "bool" | "string" | "integer";
  isUserDefined?: boolean;
}

export interface LxcConfigOptionCategories {
  [category: string]: {
    keys: {
      [key: string]: LxdConfigOption;
    }[];
  };
}

export interface LxdEntitlement {
  name: string;
  description: string;
}

export interface LxdEntityEntitlements {
  [entity: string]: {
    entitlements: LxdEntitlement[];
    project_specific: boolean;
  };
}

export interface LxdMetadata {
  configs: {
    cluster: LxcConfigOptionCategories;
    "device-disk": LxcConfigOptionCategories;
    instance: LxcConfigOptionCategories;
    "network-bridge": LxcConfigOptionCategories;
    "network-macvlan": LxcConfigOptionCategories;
    "network-ovn": LxcConfigOptionCategories;
    "network-physical": LxcConfigOptionCategories;
    "network-routed": LxcConfigOptionCategories;
    "network-sriov": LxcConfigOptionCategories;
    project: LxcConfigOptionCategories;
    server: LxcConfigOptionCategories;
    "storage-btrfs": LxcConfigOptionCategories;
    "storage-ceph": LxcConfigOptionCategories;
    "storage-cephfs": LxcConfigOptionCategories;
    "storage-cephobject": LxcConfigOptionCategories;
    "storage-dir": LxcConfigOptionCategories;
    "storage-lvm": LxcConfigOptionCategories;
    "storage-zfs": LxcConfigOptionCategories;
    "storage-lvmcluster": LxcConfigOptionCategories;
    "storage-linstor": LxcConfigOptionCategories;
    "storage-truenas": LxcConfigOptionCategories;
    devices: {
      [deviceType: string]: {
        keys: {
          [key: string]: LxdConfigOption;
        }[];
      };
    };
  };
  entities: LxdEntityEntitlements;
}

export type LxdConfigOptionsKeys = keyof LxdMetadata["configs"];
