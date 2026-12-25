## 0.23-p1
## What's Changed
> **Based on `canonical/lxd-ui` 0.23.1.**
>
> **Needs Incus 7.8 or newer for the new Incus 7.8 features** (and 7.7+ for routed NIC ACLs). On older servers they stay hidden and the rest of the UI works as before.
>
> **Incus 7.8 upgrade notes:**
> - **Cluster upgrades:** database schema v77 → v78 blocks rolling upgrades — upgrade all cluster members at the same time.
> - **OpenFGA:** make sure OpenFGA is reachable before starting Incus 7.8 for the first time (`auth_openfga_view_sensitive` and `auth_openfga_shared_networks_project` patches run at startup).
> - **Authorization scriptlets:** viewers now need `can_view_sensitive` to see `cloud-init.*`, `environment.*`, `systemd.credential.*`, and `user.*` config keys.
> - **Backup imports:** importing a backup whose `volatile.uuid` already exists fails unless **Import as a copy** is checked.
> - **Clustered LVM:** do not restart `lvmlockd`/`sanlock`/`wdmd` while shared volume groups are active.

### ✨ New Features
- (feat) **Upstream `lxd-ui` 0.23 / 0.23.1 base migration**:
  - New **Overview** dashboard with server/cluster resource utilization and quick status
  - New **Projects** list page and unified sidebar navigation
  - **Pragma Design System** icons (`DsIcon`) and updated typography/dark-mode styling
  - Instance & profile **`user.*` properties** editor, expanded disk device options, configuration key search across forms, and **Identity & Preferences** views
- (feat) **Incus 7.8** support (plus 7.7 `nic_routed_acls`):
  - Networks: **managed `routed` network type** (`network_type_routed`) with optional parent interface, MTU, VLAN, GVRP, VRF, IPv4/IPv6 subnets, gateway mode (`auto`/`none`), host address, host tables, VM DHCP toggle, DNS nameservers, static IP reservation inputs, and **routed NIC ACLs** (`nic_routed_acls`)
  - Virtual machines: **AMD SEV-SNP** memory encryption toggle (`security.sev.policy.snp`) in Security policies
  - Virtual machines: **Repair VM** action (`POST /1.0/instances/{name}/debug/repair`) on stopped VMs to discard corrupted qcow2 dirty bitmaps (`discard_bitmaps`)
  - Instances: **Import as a copy** (`X-Incus-copy: true`) option when uploading an instance backup file to regenerate UUIDs and MAC addresses
  - Storage: **Size column** on custom volume snapshots (`GET /1.0/storage-pools/{pool}/volumes/{type}/{name}/snapshots/{snap}/state`)
  - Projects: **`restricted.migrations.servers`** allowlist, **`restricted.networks.peers`** restriction, and **`full`** option for container syscall interception restrictions
  - Images: **alias description** on image import using atomic `X-Incus-aliases` header
  - Server settings: **Loki Tenant ID** (`target.tenant`) on Loki logging targets
  - Permissions: authorization scriptlet setup documents the new **`can_view_sensitive`** entitlement

## 0.22-p20
## What's Changed
> **Needs Incus 7.7 or newer for the new features.** On older servers they stay hidden and the rest of the UI works as before.

### ✨ New Features
- (feat) **Incus 7.7** support:
  - Virtual machines: **kernel command line override** (`boot.kernel.cmdline`) in Boot settings for direct Linux boot; `boot.pxe` now notes it must be set directly on the VM rather than inherited from a profile
  - Migration: **leave source VM paused** (`keep_paused`) option when live-migrating a running VM to a remote cluster
  - Storage: **import custom volume backups from a remote URL** alongside local file upload, and **`restricted.backups.servers`** in project instance restrictions
  - Storage: **LVM snapshot CoW chunk size** (`volume.lvm.snapshots.chunk_size` on non-thinpool LVM pools and `lvm.snapshots.chunk_size` on volumes)
  - Networks: **asymmetric private VLAN ingress ID** (`vlan.ingress`) on `physical` networks and bridged NIC devices (plus `vlan` and `security.mac_filtering` on bridged NICs)
  - Devices: **PCIe Resizable BAR** (`rebar.0.size`–`rebar.5.size`) on PCI and physical GPU devices for VMs

### 📦 Other changes
- (fix) Networks: **IPAM** links each allocation's network to its own project (`allocation.project`) so allocations on shared networks no longer point to the active project
- (fix) Devices: skip metadata placeholder keys (such as `rebar.<N>.size` on Incus 7.7+) in Custom devices so broken template inputs are not rendered

## 0.22-p19
## What's Changed
> **Needs Incus 7.6 or newer for the new features.** On older servers they stay hidden and the rest of the UI works as before.

### ✨ New Features
- (feat) **Incus 7.6** support:
  - Virtual machines: **PXE boot** toggle (`boot.pxe`) in Boot settings and **`boot.priority`** on root disks, custom disks and NICs (including `skip` to exclude a device from the boot sequence)
  - Networks: **OVN NIC security filtering** (`security.mac_filtering`, `security.ipv4_filtering`, `security.ipv6_filtering`) on OVN network devices
  - Networks: **SR-IOV live migration** options (`failover` bridge and `variant` VFIO driver such as `mlx5`) on SR-IOV networks and NIC devices
  - Networks: **BGP communities** (`bgp.communities`) on bridge and OVN networks
  - Storage: **follow instance on migration** (`migration.follow_instance`) on custom filesystem and block volumes for VMs
  - Clustering: **cluster healing delay** (`cluster.healing_delay`) in Cluster settings alongside the healing threshold
  - Instances: show **VM disk I/O counters** (bytes and operations read/written) and **TPM endorsement keys** on the Overview Devices table
  - Permissions: authorization scriptlet setup documents the new request fields (`URL`, `Path`, `Query`, `Method`) on `details`

### 📦 Other changes
- (fix) Instances: the **terminal** falls back to `sh` when the instance has no `bash`
- (fix) IncusOS: API calls honour `ROOT_PATH` when served under a subpath

## 0.22-p18
## What's Changed
> **Needs Incus 7.5 or newer.** On older servers these features stay hidden and the rest of the UI works as before.
>
> Upgrading Incus with OpenFGA configured: make sure OpenFGA is reachable first. The first 7.5 start writes a new authorization model to OpenFGA and Incus does not start until that succeeds.

### ✨ New Features
- (feat) **Incus 7.5** support:
  - Instances and profiles: **security tags** (`security.tags`) in Security policies. Incus does not act on them itself; OpenFGA sees each tag as an object linked to the instances that carry it
  - Permissions: the setup page edits the **authorization scriptlet**, with an example. On 7.5 the scriptlet sees OIDC token claims such as groups, so it can restrict SSO users without OpenFGA
  - Networks: bridges can stop serving the host's `/etc/hosts` over DNS (`dns.include_hosts`)
  - Instances: custom volumes mounted into a container can **copy the files already at the mount point** into the volume on first use (`initial.copy`)
  - Instances: physical GPUs take an **NVIDIA P2P clique** (`nvidia.clique`, 0–15)

## 0.22-p17
## What's Changed
### ✨ New Features
- (feat) **Permissions with OpenFGA** — a new Permissions section manages who can do what when Incus authorizes users through OpenFGA. Grant users and groups a role (admin, operator, user, viewer) or a single permission on the server, a project or any resource Incus knows about; manage group members; check what a user can actually do; and set up the OpenFGA connection and which clients it authorizes (with warnings before you route your own login away from full access, or leave every SSO user a full admin). The page talks to OpenFGA from your browser with the key saved in the server settings (admins only), so OpenFGA must be reachable from admin machines over HTTPS and allow the UI's origin in CORS
- (feat) **Firecloud** (preview): a cluster bootstrapper for Incus in `firecloud/`, forked from MicroCloud 3.3 and packaged as a .deb. It installs Incus from Zabbly, MicroOVN and optionally MicroCeph, TrueNAS or clustered LVM tools plus the Incendio UI, sets up the cluster with storage on disks, partitions or loop files, and keeps OVN and Ceph settings in sync with Incus. Released separately (firecloud-v* tags), under AGPL-3.0

## 0.22-p16
## What's Changed
### ✨ New Features
- (feat) Kubernetes: **restart the cluster controllers** from the Management appliance tab, which also lists the controllers and any nodes Cluster API cannot reach. The agent restarts them itself when they get stuck after the appliance was paused or the host slept: clusters used to stay in provisioning with their nodes reported "unreachable". Needs Kubernetes agent 0.3.1

### 📦 Other changes
- (fix) Kubernetes: new clusters get a **fixed IPv4 API endpoint**. On networks with IPv6, a cluster could get an IPv6 endpoint its load balancer does not serve and never come up. Clusters already stuck that way now say so and suggest recreating them. Needs Kubernetes agent 0.3.1

## 0.22-p15
## What's Changed
### ✨ New Features
- (feat) Kubernetes: **LoadBalancer services** — install MetalLB when creating a cluster or later from its page, and Services of type LoadBalancer get an external IP instead of staying pending. Incendio suggests a free address range on the cluster's Incus network (away from DHCP, leases and other clusters' ranges) and the cluster page lists every LoadBalancer service with its address; the range can be changed and MetalLB removed again. Needs Kubernetes agent 0.3.0 (update it from the Management appliance tab)

## 0.22-p14
## What's Changed
### ✨ New Features
- (feat) Clustering: **placement groups** on Incus — keep a group's instances apart on different cluster members (spread) or together on as few as possible (compact), strictly or as a preference. Groups are per project; instances join one from the create form's target, their details, or a profile. Incendio enforces them with its own placement scriptlet, installed with the first group (an existing custom scriptlet is only replaced if you confirm), and the page shows whether they are enforced
- (feat) Instances: **memory disks (tmpfs)** — attach an in-memory file system to a container or profile, optionally as an overlay on an existing directory, with size, mode and owner
- (feat) Kubernetes: **roll back the agent** — go back to the agent version the last update replaced (and forward again) from the Management appliance tab

## 0.22-p13
## What's Changed
### ✨ New Features
- (feat) Storage: **browse custom volumes** — a Files tab on custom filesystem volumes to browse, download, upload (several files at once, with progress and an overwrite warning), create folders and delete files or whole folders, without attaching the volume to an instance
- (feat) Instances: the **File Explorer** tab can now upload files and create folders too

### 📦 Other changes
- (fix) Instances: the File Explorer works on Incus — every entry showed as "unknown" and folders could not be opened, and modification times now display
- (fix) Opening a permissions page by URL (identities, groups, IdP groups) explains that Incus manages permissions outside the server instead of showing a page that cannot load
- (docs) Kubernetes: ideas not built yet (LoadBalancer services, external CAPN clusters, autoscaling, appliance image)
- (chore) Removed unused search helpers

## 0.22-p12
## What's Changed
### ✨ New Features
- (feat) Kubernetes: **upgrade clusters** — an Upgrade action on the cluster page moves a cluster to a newer Kubernetes version (the next versions with a kubeadm image, one minor at a time). Cluster API replaces control-plane nodes first, then workers, one at a time; the page shows the nodes' version against the target while it rolls out
- (feat) Kubernetes: **Scaling** and **Upgrading** statuses — clusters no longer show as Ready while Cluster API adds, replaces or removes nodes; the status follows the rollout until every node has joined
- (feat) Kubernetes: **live activity log** on the cluster page — Kubernetes events and the Cluster API / CAPN controllers' log lines about the cluster, oldest first, refreshed every few seconds while it changes (repeats folded, warnings/errors filter), plus a **bootstrap log** button on every node that tails its kubeadm/cloud-init output
- (feat) Kubernetes: **update the agent from the UI** — the Management appliance tab shows when a newer Kubernetes agent is released and installs it in one click (downloaded inside the appliance, checksum-verified, previous binary kept); features that need a newer agent say so instead of failing
- (feat) Kubernetes: explain **why a node failed to bootstrap** — a node whose kubeadm run failed (for example `[ERROR NumCPU]`) is flagged on the cluster page with the reason and its log tail, instead of looking like it is still coming up

### 📦 Other changes
- (fix) Kubernetes: control planes smaller than kubeadm's minimum (2 CPUs, 1700 MiB) are rejected on the create form and by the agent — they used to hang forever at "control plane not initialized"
- (fix) Kubernetes: agent validation errors are shown with their message instead of a bare "agent responded 422"
- (docs) README rewritten for end users around Incendio's features

## 0.22-p11
## What's Changed
### ✨ New Features
- (feat) Kubernetes: **Clusters** is now the main page — a list of agent-managed clusters (status with live CAPI phase and blocking reason, Kubernetes version, ready/desired control-plane and worker counts, API endpoint, project link) with SWR-style polling and per-cluster delete, plus **Create cluster** and **Kubernetes settings** actions. Creating a cluster is a dedicated multi-section form (Cluster, Machines, Infrastructure credentials, Generated artifacts) with side-navigation, matching the rest of Incendio's create/edit panels
- (feat) Kubernetes: **cluster detail page** — general info (status, phase, version, API endpoint, project, ready counts), **Control plane / Workers / Load balancer** node lists linking to each Incus instance with its instance status, Kubernetes node readiness (and why it is not ready), IPv4 and version, plus the cluster's CAPI **conditions**
- (feat) Kubernetes: **scale clusters** from the detail page — control-plane (odd sizes, for etcd quorum) and worker counts are patched into the cluster's CAPI topology and rolled out by Cluster API
- (feat) Kubernetes: **kubeconfig** — show, copy or download a cluster's admin kubeconfig on demand from the detail page
- (feat) Kubernetes: **Kubernetes version** is a picker of valid kubeadm images (v1.37.0 … v1.33.0, Ubuntu 24.04) instead of a free-text field; the generator, management-appliance deploy, and agent cluster create default to `v1.37.0`
- (feat) Kubernetes: **management appliance** — the **Kubernetes settings** view deploys the CAPI/CAPN control plane as a privileged, nested Incus **container** (`images:ubuntu/24.04/cloud`) running single-node k3s, in its own `incendio-mgmt` project, exposed via a host proxy device on `:8843`. The appliance tab shows a live **bring-up checklist** (container → cloud-init bootstrap → agent reachable → CAPN ready → Incus trust) with the bootstrap log tail, the appliance's Incus client certificate is **trusted automatically** on deploy (or with one click for existing appliances), and the agent handle (URL + token) is stored in `user.k8s.api-config` so every session reconnects. Create cluster is only enabled once the appliance is fully ready; without an agent, the pure-browser artifact generator still works.
- (feat) Kubernetes agent (`@incendio/k8s`): a thin broker over CAPI/CAPN (no reconcile loop) — project-per-cluster with `user.incendio.*` metadata, `clusterctl generate | kubectl apply` create, live status from the Cluster/Machine CRDs (cache fallback in `bun:sqlite` + drizzle), one-shot teardown, `GET /v1/clusters/:name/kubeconfig`, `PATCH /v1/clusters/:name` scaling, and a pinned appliance **bootstrap script** (k3s + clusterctl + CAPN, self-signed agent TLS, systemd unit) driven by cloud-init.

### 📦 Other changes
- (chore) Branding: new Incendio logo and favicon
- (fix) Kubernetes: **Create cluster now applies every form option** — only name, version and counts used to reach the agent, so CNI (flannel), machine types/flavors/profiles/targets, load balancer, image and pod/service CIDRs were silently ignored and clusters came up without a CNI (nodes never Ready). The form's template variables are now sent as-is (the same ones the preview shows) and the agent rejects unknown variables instead of dropping them
- (fix) Kubernetes: node ready counts use CAPI's `Ready` condition — a joined node without a working CNI no longer shows as ready
- (fix) Kubernetes agent: talks to Incus by **pinning the server certificate's fingerprint** (Incus serves a self-signed leaf without the dialled IP in its SANs, which Bun cannot trust via `ca`)
- (fix) Kubernetes: appliance deploy works when the `default` profile has no root disk or NIC (a pool and a NAT network are picked automatically), and uses the `cloud` image variant so the cloud-init bootstrap actually runs; a missing cloud-init is reported instead of hanging on "bootstrapping"
- (fix) Kubernetes: **Test connection** verifies the token before saving it (it used to overwrite a good handle with a stale token), rejected tokens get an actionable message, and agent errors show their detail, not just the generic summary
- (fix) Kubernetes: deleting a cluster from its detail page no longer crashes the page (instances being torn down can be listed without config); you are taken back to the cluster list right away, where the cluster shows as **Deleting** until the teardown finishes, and the result is reported by a toast

## 0.22-p10
## What's Changed
### ✨ New Features
- (feat) Instances: **Access** tab — a read-only "who can access" list (identifier, role, provider) for the instance, from `GET /1.0/instances/{name}/access` (`instance_access`)
- (feat) Projects: **Access** page in the project menu — the same read-only access list for the project, from `GET /1.0/projects/{name}/access` (`project_access`)
- (feat) Settings: trusted certificates now support a **description** — a new Description column, an optional description field in the Add dialog, and an inline edit action to change it (`certificate_description`)
- (feat) Projects: new restriction toggles — **VM nesting** (`restricted.virtual-machines.nesting`, allow/block) under Restrictions → Instances, and **Available storage pools** (`restricted.storage-pools.access`, a comma-separated allow-list of pool names) under Restrictions → Device usage
- (feat) Storage: **ZFS vdev/raid builder** when creating a ZFS pool — pick a vdev type (stripe / mirror / raidz1 / raidz2) and list block devices to compose the pool source (`storage_zfs_vdev`); **btrfs volume compression** (`btrfs.compression`: zstd/lzo/zlib/none); and **initial owner** (`initial.uid`/`initial.gid`/`initial.mode`) on custom filesystem volumes (`storage_initial_owner`)
- (feat) Storage: **bucket backups** — export a bucket to a downloadable backup archive and import a bucket from one (`storage_bucket_backup`), with new Export actions on each bucket and an Import bucket button on the Buckets page; plus a caution when creating a **bucket on a local (non-object) pool** without the server's `core.storage_buckets_address` set (`storage_buckets_local`)

## 0.22-p9
## What's Changed
### ✨ New Features
- (feat) Settings: **server logging targets** panel (Settings → Logging) — create/edit/delete named `logging.*` targets for **Loki / syslog / webhook** (address, level, event types, auth, CA cert, retry, facility, lifecycle filters) (`server_logging`, `server_logging_webhook`)
- (feat) Settings: dedicated **ACME certificates** section (Settings → ACME) — a form for the `acme.*` keys (ToS, email, domain, CA URL, HTTP-01/DNS-01 challenge, DNS provider/environment/resolvers, EAB) (`acme`)
- (feat) Cluster: **Cluster settings** page (Settings → Cluster) — automatic **re-balancing** settings (`cluster.rebalance.*` + healing/offline thresholds) and a Starlark **placement scriptlet** editor (`instances.placement.scriptlet`), Incus's alternative to placement groups (`cluster_rebalance`, `instances_placement_scriptlet`)
- (feat) Cluster: cluster groups now show **config** + **used-by** in the edit panel

### 📦 Other changes
- (feat) Nav: settings grouped into an expandable **Settings** menu (Certificates, Logging, ACME, and the original settings table renamed **Advanced**); **Cluster settings** moved under the **Clustering** menu as "Settings"
- (fix) Instances: the CPU topology sockets/cores/threads inputs now stack vertically instead of overflowing
- (fix) Cluster: editing a cluster group no longer drops its config (`user.*`, CPU baselines)

## 0.22-p8
## What's Changed
### ✨ New Features
- (feat) Networking: **NIC-device type options** in the network-device panel, shown by the selected managed network's type — macvlan **mode** (bridge/vepa/passthru/private) + VLAN; SR-IOV **`security.trusted`** + **`security.mac_filtering`** + VLAN; OVN **nesting** (`nested` + VLAN) and **static routes** (`ipv4.routes`/`ipv6.routes`)
- (feat) Instances: instance overview now shows **Started**, **Uptime**, **CPU time** and **Allocated CPU time** (`instance_state_started_at`, `instances_state_total`)
- (feat) Instances: **richer custom-disk options** — I/O bus (virtio-scsi/virtio-blk/nvme/usb), I/O cache, combined byte/s+IOPS **read/write/max limits** with **burst** + burst length, and **WWN** (virtio-scsi)
- (feat) Instances: **migration refresh + live toggle** — the migrate dialog gains a "Refresh (incremental transfer)" checkbox and, for running instances, a "Live migration" toggle (enables live project moves) (`instance_refresh_migration`)
- (feat) Instances: **SMBIOS & credentials** editor — a raw key/value section for `smbios11.*`, `systemd.credential.*` and `systemd.credential-binary.*` (`instance_smbios11`, `instance_systemd_credentials`)
- (feat) Instances: **explicit VM CPU topology** — a "topology" CPU-limit mode building `limits.cpu=sockets=N,cores=N,threads=N` (`instance_limits_cpu_topology`)

### 📦 Other changes
- (fix) Networking: editing a NIC device no longer drops device keys the panel doesn't manage (e.g. `hwaddr`, `mtu`, `boot.priority`) — the existing config is now preserved on save

## 0.22-p7
## What's Changed
### ✨ New Features
- (feat) Instances: **UEFI/NVRAM viewer** — a VM-only "UEFI Variables" tab on the instance detail page lists UEFI variables grouped by GUID (attributes, value, size) with per-variable delete (`instance_nvram`)
- (feat) Instances: **QEMU scriptlet editor** — `raw.qemu.scriptlet` now edits in a code editor with line numbers; the QEMU scriptlet, QMP and `raw.qemu.conf` raw-config rows are gated on their API extensions so they only appear when the server supports them

### 📦 Other changes
- (fix) Images: the base-image selector no longer splits one architecture into two — local images (canonical `aarch64`/`x86_64`) are now normalised to the simplestreams alias (`arm64`/`amd64`) so they group with online images
- (fix) Instances/Profiles: the "Placement group" target option no longer appears on Incus — placement groups are LXD-only (Incus uses placement scriptlets), so the option/select is gated on the `instance_placement_groups` extension
- (fix) Storage: the volumes list no longer 404s on Incus — `hasStorageVolumesAll` gates on the base `storage_volumes_all` endpoint extension (absent on Incus 7.4), so the UI falls back to collecting volumes per pool
- (chore) CI: releases are now cut by pushing a **tag** (e.g. `0.22-p7`) instead of on every push to `incus-port`; the release body is the matching CHANGELOG section

## 0.22-p6
## What's Changed
### ✨ New Features
- (feat) Networking: **SNAT toggle** on network forwards (bridged networks)
- (feat) Networking: **DNS nameservers** (`dns.nameservers`) field for bridged and OVN networks
- (feat) Instances: **VGA console screenshot** action — download a PNG of a running VM's console
- (feat) Instances: snapshot schedule interval gains **`@midnight`** and the instance-only **`@startup`** alias

### 📦 Other changes
- (chore) Networking: many bridge/OVN network config widgets (routes, DHCP, IPv6 stateful) were already present; remaining NIC-device keys (macvlan mode, SR-IOV) stay raw-config/YAML for now
- (chore) CI: release workflow now publishes only the latest CHANGELOG section as the release body, and uses `softprops/action-gh-release@v3`

## 0.22-p5
## What's Changed
### ✨ New Features
- (feat) Networking: **OVN interconnect network integrations** — server-global CRUD (northbound/southbound connections, TLS certs, transit pattern) plus `type: remote` network peers that target an integration
- (feat) Networking: **OVN network load balancers** for Incus (backend model) — the tab was previously gated behind an LXD-only extension; adds backend + port editing, health-check config and a live backend-health panel
- (feat) Networking: **Network address sets** — project-scoped CRUD of named IP/CIDR/range groups, referenced from ACL rules via `$name`
- (feat) Networking: **Network DNS zones** — project-scoped CRUD plus a records editor (type/value/ttl entries)
- (feat) Storage: full **storage-pool driver** coverage — LINSTOR, TrueNAS, LVM, Btrfs, Dir sub-forms and extended Ceph/CephFS/CephObject (+31 config keys); driver picker greys out drivers unsupported by the server
- (feat) Instances: broad instance-config coverage (101/110 settable keys) incl. `boot.autorestart`, memory hotplug, OOM priority, `security.iommu`, SELinux/SEV, syscalls interception, NVIDIA, OCI and a raw-config section
- (feat) Settings: dropdown selectors for `acme.challenge`, `backups.compression_algorithm`, `images.compression_algorithm` and `instances.nic.host_name`

### 📦 Other changes
- (feat) Nav: "Interconnect" entry below Clustering; "Address sets" and "Zones" under Networking
- (fix) Re-gate `storage_volumes_all` on Incus's `storage_volumes_all_projects` so "volumes across all projects" works
- (fix) Rename user-facing "Local peering(s)" → "Peering(s)" (peers can now be remote)
- (chore) Remove the unused `hasExplicitTrustToken` flag
- (chore) GitHub Actions workflow: build the UI into a zip bundle and publish a release on push to `incus-port`
