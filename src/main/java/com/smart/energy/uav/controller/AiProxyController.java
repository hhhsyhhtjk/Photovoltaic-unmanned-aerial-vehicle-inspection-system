package com.smart.energy.uav.controller;

import com.smart.energy.uav.common.ApiResponse;
import com.smart.energy.uav.config.AppProperties;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@Tag(name = "AI识别代理接口")
@RestController
@RequestMapping(path = "/api/ai", produces = MediaType.APPLICATION_JSON_VALUE)
public class AiProxyController {

	private final AppProperties properties;
	private final RestClient restClient = RestClient.create();

	public AiProxyController(AppProperties properties) {
		this.properties = properties;
	}

	@Operation(summary = "转发图片到AI识别服务")
	@PostMapping(path = "/recognize", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ApiResponse<Map> recognize(@RequestPart("file") MultipartFile file) {
		if (file.isEmpty()) {
			throw new IllegalArgumentException("文件不能为空");
		}
		String url = properties.getAi().getRecognizeUrl();
		if (url == null || url.isBlank()) {
			throw new IllegalArgumentException("未配置 app.ai.recognize-url");
		}

		MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
		body.add("file", file.getResource());

		ResponseEntity<Map> resp = restClient.post()
			.uri(url)
			.contentType(MediaType.MULTIPART_FORM_DATA)
			.body(body)
			.retrieve()
			.toEntity(Map.class);

		return ApiResponse.success("转发成功", resp.getBody());
	}
}

