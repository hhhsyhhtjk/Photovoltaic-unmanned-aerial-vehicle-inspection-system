package com.smart.energy.uav.config;

import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
	@Bean
	public OpenAPI api() {
		return new OpenAPI()
			.info(new Info()
				.title("Smart Energy UAV Inspection Platform API")
				.description("无人机能源巡检平台 后端API（示例）")
				.version("0.1.0")
				.license(new License().name("Apache 2.0")))
			.externalDocs(new ExternalDocumentation()
				.description("Docs")
				.url("https://example.com/docs"));
	}
}

