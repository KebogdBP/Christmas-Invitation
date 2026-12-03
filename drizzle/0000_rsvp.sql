CREATE TABLE `replies` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`attendance` text NOT NULL,
	`children` integer NOT NULL,
	`updated_at` text NOT NULL
);
