package com.jobportal.job_portal_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;

@EnableAsync
@SpringBootApplication
public class JobPortalBackendApplication {

	public static void main(String[] args) {
		loadDotEnv();
		SpringApplication.run(JobPortalBackendApplication.class, args);
	}

	private static void loadDotEnv() {
		// Look for .env file in parent directory, current directory, or child directory
		String[] paths = { "../.env", "./.env", "./job-portal-backend/.env" };
		File envFile = null;
		for (String path : paths) {
			File f = new File(path);
			if (f.exists() && f.isFile()) {
				envFile = f;
				break;
			}
		}

		if (envFile != null) {
			System.out.println("Loading environment variables from: " + envFile.getAbsolutePath());
			try {
				List<String> lines = Files.readAllLines(Paths.get(envFile.getAbsolutePath()));
				for (String line : lines) {
					line = line.trim();
					if (line.isEmpty() || line.startsWith("#")) {
						continue;
					}
					int eqIdx = line.indexOf('=');
					if (eqIdx > 0) {
						String key = line.substring(0, eqIdx).trim();
						String value = line.substring(eqIdx + 1).trim();
						// Remove optional quotes around the value
						if (value.startsWith("\"") && value.endsWith("\"")) {
							value = value.substring(1, value.length() - 1);
						} else if (value.startsWith("'") && value.endsWith("'")) {
							value = value.substring(1, value.length() - 1);
						}
						System.setProperty(key, value);
					}
				}
			} catch (IOException e) {
				System.err.println("Failed to read .env file: " + e.getMessage());
			}
		} else {
			System.out.println("No .env file found. Proceeding with system environment variables.");
		}
	}

}
