package com.smart.energy.uav.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app")
public class AppProperties {
	private Ai ai = new Ai();
	private FileStorage fileStorage = new FileStorage();

	public Ai getAi() {
		return ai;
	}

	public FileStorage getFileStorage() {
		return fileStorage;
	}

	public static class Ai {
		private String recognizeUrl;

		public String getRecognizeUrl() {
			return recognizeUrl;
		}

		public void setRecognizeUrl(String recognizeUrl) {
			this.recognizeUrl = recognizeUrl;
		}
	}

	public static class FileStorage {
		private String path;

		public String getPath() {
			return path;
		}

		public void setPath(String path) {
			this.path = path;
		}
	}
}

