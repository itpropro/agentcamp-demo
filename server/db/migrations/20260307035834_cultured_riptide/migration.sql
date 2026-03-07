CREATE TABLE `demo_artifacts` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`source_request_id` text,
	`artifact_type` text NOT NULL,
	`title` text NOT NULL,
	`summary` text NOT NULL,
	`body` text NOT NULL,
	`owner_name` text NOT NULL,
	`owner_team` text NOT NULL,
	`status` text DEFAULT 'published' NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `fk_demo_artifacts_scenario_id_demo_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `demo_scenarios`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_demo_artifacts_source_request_id_demo_requests_id_fk` FOREIGN KEY (`source_request_id`) REFERENCES `demo_requests`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE TABLE `demo_knowledge_sources` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`title` text NOT NULL,
	`source_type` text NOT NULL,
	`canonical_path` text NOT NULL,
	`summary` text NOT NULL,
	`content` text NOT NULL,
	`tags_json` text DEFAULT '[]' NOT NULL,
	`integration_mode` text DEFAULT 'simulated-rag' NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `fk_demo_knowledge_sources_scenario_id_demo_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `demo_scenarios`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `demo_people` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`team` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`kind` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `fk_demo_people_scenario_id_demo_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `demo_scenarios`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `demo_requests` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`requester_name` text NOT NULL,
	`requester_role` text NOT NULL,
	`channel` text NOT NULL,
	`message` text NOT NULL,
	`category` text NOT NULL,
	`topic` text NOT NULL,
	`priority` text NOT NULL,
	`owner_team` text NOT NULL,
	`missing_info_json` text DEFAULT '[]' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`extracted_summary` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	CONSTRAINT `fk_demo_requests_scenario_id_demo_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `demo_scenarios`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `demo_run_steps` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`step_key` text NOT NULL,
	`label` text NOT NULL,
	`phase` text NOT NULL,
	`owner_label` text NOT NULL,
	`detail` text NOT NULL,
	`step_type` text NOT NULL,
	`integration_mode` text NOT NULL,
	`status` text NOT NULL,
	`system_keys_json` text DEFAULT '[]' NOT NULL,
	`output_label` text DEFAULT '' NOT NULL,
	`position_x` integer DEFAULT 0 NOT NULL,
	`position_y` integer DEFAULT 0 NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `fk_demo_run_steps_scenario_id_demo_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `demo_scenarios`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `demo_scenarios` (
	`id` text PRIMARY KEY,
	`key` text NOT NULL,
	`label` text NOT NULL,
	`short_label` text NOT NULL,
	`icon` text NOT NULL,
	`eyebrow` text NOT NULL,
	`headline` text NOT NULL,
	`description` text NOT NULL,
	`request_label` text NOT NULL,
	`owner_team` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `demo_systems` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`key` text NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`summary` text NOT NULL,
	`status` text NOT NULL,
	`trust_boundary` text NOT NULL,
	`access_mode` text NOT NULL,
	`integration_mode` text NOT NULL,
	`capabilities_json` text DEFAULT '[]' NOT NULL,
	`latency_ms` integer DEFAULT 0 NOT NULL,
	`queue_depth` integer DEFAULT 0 NOT NULL,
	`load` integer DEFAULT 0 NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `fk_demo_systems_scenario_id_demo_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `demo_scenarios`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `demo_tasks` (
	`id` text PRIMARY KEY,
	`scenario_id` text NOT NULL,
	`source_request_id` text,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`owner_name` text NOT NULL,
	`owner_team` text NOT NULL,
	`priority` text NOT NULL,
	`status` text NOT NULL,
	`due_label` text DEFAULT '' NOT NULL,
	`task_type` text NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	CONSTRAINT `fk_demo_tasks_scenario_id_demo_scenarios_id_fk` FOREIGN KEY (`scenario_id`) REFERENCES `demo_scenarios`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_demo_tasks_source_request_id_demo_requests_id_fk` FOREIGN KEY (`source_request_id`) REFERENCES `demo_requests`(`id`) ON DELETE SET NULL
);
--> statement-breakpoint
CREATE INDEX `demo_artifacts_scenario_idx` ON `demo_artifacts` (`scenario_id`);--> statement-breakpoint
CREATE INDEX `demo_knowledge_sources_scenario_idx` ON `demo_knowledge_sources` (`scenario_id`);--> statement-breakpoint
CREATE INDEX `demo_people_scenario_idx` ON `demo_people` (`scenario_id`);--> statement-breakpoint
CREATE INDEX `demo_requests_scenario_idx` ON `demo_requests` (`scenario_id`);--> statement-breakpoint
CREATE INDEX `demo_run_steps_scenario_idx` ON `demo_run_steps` (`scenario_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `demo_run_steps_scenario_key_idx` ON `demo_run_steps` (`scenario_id`,`step_key`);--> statement-breakpoint
CREATE UNIQUE INDEX `demo_scenarios_key_idx` ON `demo_scenarios` (`key`);--> statement-breakpoint
CREATE INDEX `demo_systems_scenario_idx` ON `demo_systems` (`scenario_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `demo_systems_scenario_key_idx` ON `demo_systems` (`scenario_id`,`key`);--> statement-breakpoint
CREATE INDEX `demo_tasks_scenario_idx` ON `demo_tasks` (`scenario_id`);