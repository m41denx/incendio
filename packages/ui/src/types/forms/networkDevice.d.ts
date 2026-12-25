export interface NetworkDeviceFormValues {
  name: string;
  network?: string;
  nictype?: string;
  acls?: string;
  ipv4?: string;
  ipv6?: string;
  security_acls_default_ingress_action?: string;
  security_acls_default_egress_action?: string;
  parent?: string;
  boot_priority?: string;
  // nictype-specific options (shown based on the selected network's type)
  macvlan_mode?: string; // macvlan
  vlan?: string; // macvlan / sriov / ovn (nesting) / bridge
  vlan_ingress?: string; // bridge (7.7)
  security_trusted?: string; // sriov
  security_mac_filtering?: string; // sriov / ovn (7.6) / bridge
  security_ipv4_filtering?: string; // ovn (7.6)
  security_ipv6_filtering?: string; // ovn (7.6)
  failover?: string; // sriov (7.6)
  variant?: string; // sriov (7.6)
  nested?: string; // ovn
  ipv4_routes?: string; // ovn
  ipv6_routes?: string; // ovn
}
