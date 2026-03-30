package com.smart.energy.uav.dto;

import lombok.Data;

import java.time.OffsetDateTime;
import java.util.Map;

@Data
public class TaskDto {
	private String id;
	private String scene;
	private String area;
	private String routePlan;
	private Map<String, Object> parameters;
	private String status;
	private OffsetDateTime createdAt;
}

