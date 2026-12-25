export interface LxdDiskDevice {
  name?: string;
  path?: string;
  pool?: string;
  readonly?: string;
  recursive?: string;
  required?: string;
  shift?: string;
  size?: string;
  "boot.priority"?: string;
  "size.state"?: string;
  source?: string;
  "limits.read"?: string;
  "limits.write"?: string;
  "limits.max"?: string;
  "limits.max.burst"?: string;
  "limits.max.burst.length"?: string;
  // VM-only device options
  "io.bus"?: string;
  "io.cache"?: string;
  wwn?: string;
  // tmpfs: / tmpfs-overlay: disks (and ownership of created sub-paths)
  "initial.uid"?: string;
  "initial.gid"?: string;
  "initial.mode"?: string;
  // Custom volumes on containers: copy what is at the path on first use.
  "initial.copy"?: string;
  type: "disk";
}

export interface LxdIsoDevice {
  "boot.priority": string;
  "io.bus"?: string;
  pool: string;
  source: string;
  type: "disk";
}

export interface LxdNicDevice {
  name?: string;
  nictype?: string;
  parent?: string;
  network: string;
  type: "nic";
  "ipv4.address"?: string;
  "ipv6.address"?: string;
  "security.acls"?: string;
  "security.acls.default.egress.action"?: string;
  "security.acls.default.ingress.action"?: string;
  "boot.priority"?: string;
  // macvlan
  mode?: string;
  // macvlan / sriov / ovn (nesting) / bridge
  vlan?: string;
  // bridge / physical (7.7)
  "vlan.ingress"?: string;
  // sriov
  "security.trusted"?: string;
  failover?: string;
  variant?: string;
  // sriov / ovn (7.6)
  "security.mac_filtering"?: string;
  // ovn
  "security.ipv4_filtering"?: string;
  "security.ipv6_filtering"?: string;
  nested?: string;
  "ipv4.routes"?: string;
  "ipv6.routes"?: string;
}

export interface LxdPhysicalGPUDevice {
  name: string;
  type: "gpu";
  gputype: "physical";
  gid?: string;
  id?: string;
  mode?: string;
  // NVIDIA GPUDirect P2P clique advertised to the guest (0-15).
  "nvidia.clique"?: string;
  pci?: string;
  productid?: string;
  uid?: string;
  vendorid?: string;
  [key: `rebar.${number}.size`]: string | undefined;
}

export interface LxdMdevGPUDevice {
  name: string;
  type: "gpu";
  gputype: "mdev";
  id?: string;
  mdev?: string;
  pci?: string;
  productid?: string;
  vendorid?: string;
}

export interface LxdMigGPUDevice {
  name: string;
  type: "gpu";
  gputype: "mig";
  id?: string;
  "mig.ci"?: string;
  "mig.gi"?: string;
  "mig.uuid"?: string;
  pci?: string;
  productid?: string;
  vendorid?: string;
}

export interface LxdSriovGPUDevice {
  name: string;
  type: "gpu";
  gputype: "sriov";
  id?: string;
  pci?: string;
  productid?: string;
  vendorid?: string;
}

export type LxdGPUDevice =
  | LxdPhysicalGPUDevice
  | LxdMdevGPUDevice
  | LxdMigGPUDevice
  | LxdSriovGPUDevice;

export interface LxdProxyDevice {
  name: string;
  type: "proxy";
  bind?: string;
  mode?: string;
  nat?: string;
  proxy_protocol?: string;
  listen?: string;
  connect?: string;
}

export type LxdOtherDevice =
  | LxdInfinibandDevice
  | LxdPCIDevice
  | LxdTPMDevice
  | LxdUnixBlockDevice
  | LxdUnixCharDevice
  | LxdUnixHotplugDevice
  | LxdUSBDevice;

export interface LxdInfinibandDevice {
  name: string;
  type: "infiniband";
  hwaddr?: string;
  mtu?: string;
  nictype?: string;
  parent?: string;
}

export interface LxdPCIDevice {
  name: string;
  type: "pci";
  address: string;
  [key: `rebar.${number}.size`]: string | undefined;
}

export interface LxdTPMDevice {
  name: string;
  type: "tpm";
  path?: string;
  pathrm?: string;
}

export interface LxdUnixBlockDevice {
  name: string;
  type: "unix-block";
  gid?: string;
  major?: string;
  minor?: string;
  mode?: string;
  path?: string;
  required?: string;
  source?: string;
  uid?: string;
}

export interface LxdUnixCharDevice {
  name: string;
  type: "unix-char";
  gid?: string;
  major?: string;
  minor?: string;
  mode?: string;
  path?: string;
  required?: string;
  source?: string;
  uid?: string;
}

export interface LxdUnixHotplugDevice {
  name: string;
  type: "unix-hotplug";
  gid?: string;
  mode?: string;
  productid?: string;
  required?: string;
  uid?: string;
  vendorid?: string;
}

export interface LxdUSBDevice {
  name: string;
  type: "usb";
  busnum?: string;
  devnum?: string;
  gid?: string;
  mode?: string;
  productid?: string;
  required?: string;
  serial?: string;
  uid?: string;
  vendorid?: string;
}

export interface LxdNoneDevice {
  name?: string;
  type: "none";
}

export type LxdDeviceValue =
  | LxdDiskDevice
  | LxdIsoDevice
  | LxdNicDevice
  | LxdNoneDevice
  | LxdGPUDevice
  | LxdOtherDevice
  | LxdProxyDevice;

export type LxdDevices = Record<string, LxdDeviceValue>;
