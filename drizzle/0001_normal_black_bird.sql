CREATE TABLE `questions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`question` text NOT NULL,
	`industry` enum('FSI','Healthcare','Manufacturing','Others') NOT NULL,
	`answer` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `questions_id` PRIMARY KEY(`id`)
);
