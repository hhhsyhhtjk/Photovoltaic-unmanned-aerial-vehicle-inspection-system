package com.smart.energy.uav.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.Map;

@Data
public class CreateTaskRequest {
	@NotBlank
	private String scene;     // 场景：PHOTOVOLTAIC/POWERLINE/WIND
	@NotBlank
	private String area;      // 区域标识
	@NotBlank
	private String routePlan; // 航线规划JSON
	private Map<String, Object> parameters; // 其他参数
}

