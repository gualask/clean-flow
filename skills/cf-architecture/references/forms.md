# Forms

The top of a tree takes one of two partitions: one module divided by technical role, or modules by capability. Inside the one module, or inside each module, the code takes one of two shapes, chosen module by module: layers or vertical slices. Plugins and a pipeline nest in either. When none of these fits the code, name the recognized style that does, with its unit, its direction and its tree.

## One module

- **Unit**: the technical role: entry points, business logic, persistence and external systems.
- **Tree**: one folder per layer at the top, files by capability inside each.
- **Drawback to check**: a change to one capability touches every layer.

## Modules by capability

The modular monolith.

- **Unit**: the capability, one module each, inside one deployable.
- **Direction**: a module uses another only through what that module exposes, along a list without cycles.
- **Tree**: beside the files that start and wire the application, two groups:
  - the modules, each holding its own entry points (commands, handlers), business logic and persistence;
  - what more than one module uses (external systems, shared infrastructure), which never uses a module.

  A component the modules must share as one instance (a connection pool, a bus) sits in the second group, with a contract in its own terms that names no module's type; each module that needs it adapts it to its own ports in an adapter of its own, and receives it when the application starts.

  Inside a module, the shape `Inside` gives it; with layers, only those its code needs, each a file or a folder by its size, named from one convention, the same in every module that has layers.
- **Application services**: an operation that composes modules (`Boundaries`, split 3) sits in the module that owns it, named for what it does for the user; no module uses it. Not in a group of its own, and not in one module that gathers every composition.
- **Check**: name which module may use which, without cycles, and the check that enforces it: the repository's existing one rewritten, or a test where there is none.

## Layers

- **Unit**: the technical layer.
- **Direction**: each layer uses only the layers below it; or inward, as ports and adapters: the core names no adapter, database, framework or UI, and declares the ports its adapters implement.
- **Inward when**: the business logic must run unchanged under more than one driver or technology, or tests must replace a system the logic uses.
- **Conventions** for the inward direction, one rule under different names; take one and name it:
  - hexagonal: `ports`, `adapters`;
  - onion: domain model, domain services, application services, infrastructure;
  - clean: entities, use cases, interface adapters, frameworks and drivers;
  - DDD layers: `domain`, `application`, `infrastructure`, `interfaces`.
- **Tree**: one folder per layer; inward, the convention's inner rings for the core and its outer ring for the adapters, grouped by the system each adapts.

## Vertical slices

- **Unit**: the request: one folder per command or query, holding everything it needs from the entry point to storage.
- **Direction**: slices do not use each other; what they share stays small, in one shared group.
- **Tree**: requests grouped by area, one folder each; no fixed layers inside a slice, each as simple as its request allows.
- **Drawback to check**: a domain rule many requests need gets duplicated, or pulled into the shared group.

## Plugins

- **Unit**: a core, itself one module or modules by capability, and the extensions that contribute to it.
- **Direction**: extensions use the core's extension points; neither the core nor another extension uses an extension.
- **When**: the code has a registration point through which parts of the product are added, removed or enabled independently.
- **Tree**: the core; one folder per extension; the registration of extensions in one place.

## Pipeline

- **Unit**: the processing stage.
- **Direction**: each stage takes the previous stage's output and knows no other stage; the pipeline composes them.
- **When**: the work is a sequence of steps with separate responsibilities and defined input and output contracts.
- **Tree**: one file or folder per stage, the data contracts between stages, and the pipeline that composes them, inside the module or layer that owns the work.
