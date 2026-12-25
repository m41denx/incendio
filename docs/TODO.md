# TODO

Open work for Incendio and Firecloud. Tick items off here when they ship and
note the release.

## Incus 7.8

Gate every item on its API extension so 7.7 and older servers keep working.

### Worth adding

Released in 0.23-p1 (alongside the `canonical/lxd-ui` 0.23.1 base migration).

- [x] **Managed `routed` networks** (`network_type_routed`): create/edit
  managed `routed` networks (optional `parent`, `mtu`, `vlan`, `gvrp`, `vrf`,
  `ipv4/ipv6.{subnets,dhcp,gateway,host_address,host_tables}`, `dns.nameservers`),
  display subnets in the network list, and support static IP reservations on
  routed NICs.
- [x] **AMD SEV-SNP** (`amd_sev_snp`): `security.sev.policy.snp` toggle in VM
  Security policies.
- [x] **Loki multi-tenancy** (`logging_loki_tenant`): `target.tenant` field on
  Loki logging targets in Server settings.
- [x] **Backup import as a copy** (`backup_import_copy`): checkbox in instance
  backup upload sending `X-Incus-copy: true`.
- [x] **Project restrictions** (`projects_restricted_migrations_servers`,
  `projects_restricted_networks_peers`, `projects_restricted_intercept_full`):
  `restricted.migrations.servers`, `restricted.networks.peers`, and `full`
  option for `restricted.containers.interception`.
- [x] **Volume snapshot state / size** (`storage_volume_snapshot_state`): Size
  column in custom volume snapshots table using snapshot state `usage.used`.
- [x] **Sensitive config view entitlement** (`authorization_view_sensitive`):
  document `can_view_sensitive` in Authorization scriptlet setup.
- [x] **Image import alias description** (`image_import_alias_description`):
  alias description input sent atomically via `X-Incus-aliases` on upload.
- [x] **VM dirty-bitmap repair** (`instances_debug_repair_discard_bitmaps`):
  Repair action modal on stopped VMs calling
  `POST /1.0/instances/{name}/debug/repair` with `discard_bitmaps: true`.

### Nothing to do in the UI

- `storage_lvm_shared_vg_lock_timeout`: server/pool config edited via metadata.
- `auth_openfga_shared_networks_project`: OpenFGA server-side model patch.

### Upgrade warnings

- Cluster database schema v77 → v78 blocks rolling upgrades; upgrade all
  cluster members simultaneously.
- OpenFGA must be reachable during the first 7.8 startup so the
  `auth_openfga_view_sensitive` and `auth_openfga_shared_networks_project`
  patches succeed.
- Authorization scriptlets must grant `can_view_sensitive` for viewers that
  need `cloud-init.*`, `environment.*`, `systemd.credential.*`, or `user.*`.
- Do not restart `lvmlockd`/`sanlock`/`wdmd` while clustered LVM shared VGs
  are active.

## Incus 7.7

Gate every item on its API extension so 7.6 and older servers keep working.

### Worth adding

Released in 0.22-p20.

- [x] **Direct Linux boot command line** (`kernel_boot`): `boot.kernel.cmdline`
  in Boot settings (VMs only), plus disabling `boot.pxe` on profiles (Incus
  ignores `boot.pxe` inherited from profiles).
- [x] **IPAM allocation project** (`network_allocations_project`): use
  `allocation.project || project` in `NetworkIPAM.tsx` so shared-network links
  point to the network's own project.
- [x] **Keep source VM paused on live migration**
  (`instance_migration_keep_paused`): checkbox in cross-cluster live migration
  sending `keep_paused: true`.
- [x] **Custom volume URL backup import & server allowlist**
  (`storage_volume_backup_import`): Local file / Remote URL toggle in custom
  volume backup import plus `restricted.backups.servers` in project restrictions.
- [x] **LVM non-thinpool snapshot chunk size**
  (`storage_lvm_snapshot_chunk_size`): `volume.lvm.snapshots.chunk_size` on
  LVM pools (when `lvm.use_thinpool=false`) and `lvm.snapshots.chunk_size` on
  LVM / `lvmcluster` volumes.
- [x] **Asymmetric private VLAN ingress** (`nic_bridged_vlan_ingress`):
  `vlan.ingress` on `physical` networks and bridged NICs (plus bridged NIC
  `vlan` and `security.mac_filtering`).
- [x] **PCIe Resizable BAR** (`pci_rebar`): skip `<N>` placeholder keys in
  `OtherDeviceForm.tsx` and expose BAR 0–5 (`rebar.0.size`–`rebar.5.size`) on
  PCI and physical GPU devices for VMs.

### Worth considering

- [x] **Routed NIC ACLs** (`nic_routed_acls`): shipped in 0.23-p1 alongside
  `network_type_routed`.
- [ ] **Shared OVN parent networks** (`network_ovn_parent_shared`): pair with
  the open 7.5 `network_ovn_parent` item.

### Nothing to do in the UI

- `network_dns_domain_none`: `dns.domain`/`dns.search` are already free-form
  inputs with metadata descriptions pulled from Incus.
- `image_volume_size_hint`: image metadata property (no image property editor).
- `events_target`: UI subscribes cluster-wide on `/1.0/events`.

## Incus 7.6

Gate every item on its API extension so 7.5 and older servers keep working.

### Worth adding

Released in 0.22-p19.

- [x] **VM `boot.pxe` and `boot.priority=skip`** (`vm_boot_priority_skip`):
  `boot.pxe` toggle in Boot settings, plus `boot.priority` (number or `skip`)
  on root disks, custom disks and NIC devices for VMs/profiles.
- [x] **OVN NIC security filtering** (`ovn_nic_security_filtering`):
  `security.mac_filtering`, `security.ipv4_filtering` and
  `security.ipv6_filtering` toggles on OVN NIC devices.
- [x] **SR-IOV live migration** (`nic_sriov_migration`,
  `nic_sriov_migration_native`): `failover` bridge and `variant` VFIO driver
  (`mlx5`) on SR-IOV networks and NIC devices.
- [x] **Network BGP communities** (`network_bgp_communities`): BGP section
  with `bgp.communities` on bridge and OVN networks.
- [x] **Storage volume follow-instance migration**
  (`storage_volume_migration_follow_instance`): `migration.follow_instance`
  on custom storage volumes (filesystem and block).
- [x] **Cluster healing delay** (`cluster_healing_delay`):
  `cluster.healing_delay` in Cluster settings alongside `cluster.healing_threshold`.
- [x] **VM disk I/O counters** (`instance_state_disk_counters`) and **TPM
  endorsement keys** (`instances_state_tpm`): shown in the Instance Overview
  Devices table when present in instance state.
- [x] **Authorization scriptlet request details**
  (`authorization_scriptlet_request`): document `URL`, `Path`, `Query` and
  `Method` on `details` in Authorization setup.

### Nothing to do in the UI

- `instances.migration.bwlimit` (`instances_migration_bwlimit`): editable
  automatically through Server Settings via `/1.0/metadata/configuration`.
- `network_ovn_nat_address_l2proxy`: OVN `ipv4.nat.address` / `ipv6.nat.address`
  are not restricted by ingress mode in the UI.
- `certificate_ca_trust`: CA certificates use the existing `/1.0/certificates`
  trust store.
- `backup_s3_region`: standalone UI exports local tarballs only (supported in
  IncusCloud).
- `oidc_id_token`, `auth_tls_jwt_cookie`: server/client auth flows outside the
  standalone UI's browser session.

## Incus 7.5

Release notes: https://discuss.linuxcontainers.org/t/incus-7-5-has-been-released/27273

Gate every item on its API extension so 7.4 servers keep working.

### Worth adding

Released in 0.22-p18.

- [x] **Security tags** (`instance_security_tags`): `security.tags` field in the
  instance and profile Security policies section (comma-separated). Incus does
  not use the tags itself; each tag becomes a `security_tag` OpenFGA object
  with a `tag` relation to every instance carrying it. Tags have no grantable
  relations, so the Permissions grant dialog already leaves them out.
- [x] **OIDC claims in the authorization scriptlet**
  (`authorization_scriptlet_claims`): the scriptlet's `details` now has
  `Claims` (validated OIDC token claims, empty for other clients), so
  `authorization.client.oidc=scriptlet` is a real alternative to OpenFGA.
  Say so on the Permissions setup page, with an example scriptlet. Same
  wording in Firecloud's OpenFGA question.
- [x] **Bridge `dns.include_hosts`** (`network_bridge_dns_include_hosts`):
  toggle under the bridge DNS settings (dnsmasq serving `/etc/hosts`).
- [x] **Disk `initial.copy`** (`disk_initial_copy`): toggle on custom-volume
  disk devices for containers. On first use, the container's existing files at
  the mount path are copied into the volume (`volatile.initial.copied` records
  it).
- [x] **GPU `nvidia.clique`** (`gpu_physical_clique`): 0–15 field on physical
  GPU devices, advertises NVIDIA GPUDirect P2P to the guest.

### Worth considering

- [ ] **Live move to another project** (`instance_project_move_live`): a
  running instance can change project and cluster member in one live
  migration. The migrate dialog handles live and project moves separately
  today; combine them when the extension is present.
- [ ] **OVN child networks** (`network_ovn_parent`): optional parent OVN
  network when creating an OVN network (shared logical router, own subnets).
  `NetworkParentSelector` only serves physical, macvlan and SR-IOV, so OVN
  needs its own picker.
- [ ] **OCI image labels**: `org.opencontainers.image.*` labels are now
  `oci.*` image properties; show them on the image details.

### Nothing to do in the UI

- Cluster member metrics in `/1.0/metrics` (`metrics_cluster_members`), only
  relevant if a metrics page is added.
- `incus file push/pull --archive`, Windows/NetBSD/FreeBSD agent work,
  `/internal/debug/pprof/` (`internal_debug_pprof`).
- OCI image environment is no longer copied into instance config; nothing in
  the UI reads it.
- 11 security fixes: upgrade servers to 7.5.

### Upgrade warning

When OpenFGA is configured, the first 7.5 start runs the
`auth_openfga_security_tags` patch, which writes the new model to OpenFGA. If
OpenFGA is unreachable, incusd exits ("Failed applying patch") and systemd
keeps restarting it until OpenFGA is back. Make sure OpenFGA is up before
upgrading. To drop OpenFGA while the daemon is down, put
`DELETE FROM config WHERE key LIKE 'authorization.openfga.%';` in
`/var/lib/incus/database/patch.global.sql` and restart Incus.

## Firecloud

- [ ] Live test on real machines or VMs (needs KVM/ZFS; the dev box has
  neither): install, init/join, OVN sync, Ceph with loop files, TrueNAS,
  clustered LVM, OpenFGA step, UI update.
- [ ] First package release: push `firecloud-v0.1.0` after the live test.
- [ ] Preseed support for TrueNAS, clustered LVM and OpenFGA (interactive
  only today).

## Other

- [ ] Backup/PBS feature: on hold while pbs-plus is evaluated.
