import http from "@/lib/axios/http";
import { EXPERIMENT_URL } from "@/lib/constants";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export function useGetExperiments(params?: unknown) {
  return useQuery({
    queryKey: ["experiment"],
    queryFn: async () => {
      const response = await http.get(`${EXPERIMENT_URL}`, {
        params: params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useGetExperiment(id: string) {
  return useQuery({
    queryKey: ["experiment"],
    queryFn: async () => {
      const response = await http.get(`${EXPERIMENT_URL}/${id}`);
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreateExperiment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["create-experiment"],
    mutationFn: async (data: unknown) => {
      const response = await http.post(`${EXPERIMENT_URL}`, data);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["experiment"] });
    },
  });
}

export function useUpdateExperiment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["update-experiment"],
    mutationFn: async ({ data, id }: { id: string; data: unknown }) => {
      const response = await http.patch(`${EXPERIMENT_URL}/${id}`, data);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["experiment"] });
    },
  });
}

export function useDeleteExperiment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["experiment-delete"],
    mutationFn: async ({ id }: { id: string }) => {
      const response = await http.delete(`${EXPERIMENT_URL}/${id}`);
      return response.data;
    },
    onSettled: async () => {
      return await queryClient.invalidateQueries({ queryKey: ["experiment"] });
    },
  });
}

// Utility function to transform experiment form data to backend payload
export function transformExperimentFormData(formData: any) {
  console.log("Form data received:", formData); // Debug log

  const {
    name,
    description,
    number_of_rounds,
    number_of_turns,
    room_sphere_size,
    reaction_sphere_size,
    spawn_dome_size,
    off_trajectory_dome_size,
    max_stamina,
    horizontal_spawn_arc_angle,
    vertical_spawn_arc_angle,
    swap_controls_each_round,
    rounds,
    turnStimuli,
    general_positive_on_trajectory,
    general_positive_off_trajectory_no,
    general_positive_off_trajectory_yes,
    general_negative_on_trajectory,
    general_negative_off_trajectory_no,
    general_negative_off_trajectory_yes,
  } = formData;

  console.log("Extracted values:", {
    name,
    description,
    number_of_rounds,
    number_of_turns,
    room_sphere_size,
    reaction_sphere_size,
    spawn_dome_size,
    off_trajectory_dome_size,
    max_stamina,
    horizontal_spawn_arc_angle,
    vertical_spawn_arc_angle,
    swap_controls_each_round,
    rounds,
    turnStimuli,
    general_positive_on_trajectory,
    general_positive_off_trajectory_no,
    general_positive_off_trajectory_yes,
    general_negative_on_trajectory,
    general_negative_off_trajectory_no,
    general_negative_off_trajectory_yes,
  });

  // Transform rounds data
  const transformedRounds =
    rounds?.map((round: any, index: number) => ({
      stimuli_speed: {
        min: round.stimuliSpeedMin || 0,
        max: round.stimuliSpeedMax || 0,
      },
      stimuli_spawn_pause_time: {
        min: round.stimuliSpawnPauseTimeMin || 0,
        max: round.stimuliSpawnPauseTimeMax || 0,
      },
      round_number: index + 1,
      background: round.background || "",
      audio: round.ambianceMusic || "",
    })) || [];

  // Transform stimuli types data
  const stimuliTypes = [];

  if (turnStimuli?.level1) {
    stimuliTypes.push({
      level: 1,
      distribution: turnStimuli.level1.distribution || 0,
      stimuli_video: {
        positive:
          turnStimuli.level1.positiveStimuliVideo?.url ||
          turnStimuli.level1.positiveStimuliVideo ||
          "",
        negative:
          turnStimuli.level1.negativeStimuliVideo?.url ||
          turnStimuli.level1.negativeStimuliVideo ||
          "",
      },
      shoot: {
        positive: {
          on_trajectory: turnStimuli.level1.shoot?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.shoot?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.shoot?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory: turnStimuli.level1.shoot?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.shoot?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.shoot?.negative?.off_trajectory_yes || 0,
        },
      },
      hide: {
        positive: {
          on_trajectory: turnStimuli.level1.hide?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.hide?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.hide?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory: turnStimuli.level1.hide?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.hide?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.hide?.negative?.off_trajectory_yes || 0,
        },
      },
      capture: {
        positive: {
          on_trajectory:
            turnStimuli.level1.capture?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.capture?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.capture?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory:
            turnStimuli.level1.capture?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.capture?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.capture?.negative?.off_trajectory_yes || 0,
        },
      },
      magnet: {
        positive: {
          on_trajectory:
            turnStimuli.level1.magnet?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.magnet?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.magnet?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory:
            turnStimuli.level1.magnet?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.magnet?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.magnet?.negative?.off_trajectory_yes || 0,
        },
      },
      no_response: {
        positive: {
          on_trajectory:
            turnStimuli.level1.no_response?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.no_response?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.no_response?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory:
            turnStimuli.level1.no_response?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level1.no_response?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level1.no_response?.negative?.off_trajectory_yes || 0,
        },
      },
    });
  }

  if (turnStimuli?.level2) {
    stimuliTypes.push({
      level: 2,
      distribution: turnStimuli.level2.distribution || 0,
      stimuli_video: {
        positive:
          turnStimuli.level2.positiveStimuliVideo?.url ||
          turnStimuli.level2.positiveStimuliVideo ||
          "",
        negative:
          turnStimuli.level2.negativeStimuliVideo?.url ||
          turnStimuli.level2.negativeStimuliVideo ||
          "",
      },
      shoot: {
        positive: {
          on_trajectory: turnStimuli.level2.shoot?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.shoot?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.shoot?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory: turnStimuli.level2.shoot?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.shoot?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.shoot?.negative?.off_trajectory_yes || 0,
        },
      },
      hide: {
        positive: {
          on_trajectory: turnStimuli.level2.hide?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.hide?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.hide?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory: turnStimuli.level2.hide?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.hide?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.hide?.negative?.off_trajectory_yes || 0,
        },
      },
      capture: {
        positive: {
          on_trajectory:
            turnStimuli.level2.capture?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.capture?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.capture?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory:
            turnStimuli.level2.capture?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.capture?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.capture?.negative?.off_trajectory_yes || 0,
        },
      },
      magnet: {
        positive: {
          on_trajectory:
            turnStimuli.level2.magnet?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.magnet?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.magnet?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory:
            turnStimuli.level2.magnet?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.magnet?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.magnet?.negative?.off_trajectory_yes || 0,
        },
      },
      no_response: {
        positive: {
          on_trajectory:
            turnStimuli.level2.no_response?.positive?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.no_response?.positive?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.no_response?.positive?.off_trajectory_yes || 0,
        },
        negative: {
          on_trajectory:
            turnStimuli.level2.no_response?.negative?.on_trajectory || 0,
          off_trajectory_no:
            turnStimuli.level2.no_response?.negative?.off_trajectory_no || 0,
          off_trajectory_yes:
            turnStimuli.level2.no_response?.negative?.off_trajectory_yes || 0,
        },
      },
    });
  }

  // Transform stimuli settings
  const stimuliSettings = {
    on_trajectory: {
      positive: general_positive_on_trajectory || 0,
      negative: general_negative_on_trajectory || 0,
    },
    off_trajectory: {
      positive: general_positive_off_trajectory_no || 0,
      negative: general_negative_off_trajectory_no || 0,
    },
    off_trajectory_corrected: {
      positive: general_positive_off_trajectory_yes || 0,
      negative: general_negative_off_trajectory_yes || 0,
    },
  };

  // Transform game settings
  const gameSettings = {
    spawn_arc_angle: {
      horizontal: horizontal_spawn_arc_angle || 0,
      vertical: vertical_spawn_arc_angle || 0,
    },
    no_of_rounds: number_of_rounds || 0,
    no_of_turns: number_of_turns || 0,
    room_sphere_size: room_sphere_size || 0,
    reaction_sphere_size: reaction_sphere_size || 0,
    spawn_dome_size: spawn_dome_size || 0,
    off_trajectory_dome_size: off_trajectory_dome_size || 0,
    max_stamina: max_stamina || 0,
    swap_controls_each_round: swap_controls_each_round || false,
  };

  const finalPayload = {
    reference: "",
    name: name || "",
    description: description || "",
    game_settings: gameSettings,
    rounds: transformedRounds,
    stimuli_types: stimuliTypes,
    status: "active",
    stimuli_settings: stimuliSettings,
  };

  console.log("Final transformed payload:", finalPayload);
  return finalPayload;
}

// Sample payload for reference - this shows the expected backend format
export function getSampleExperimentPayload() {
  return {
    _id: "6881fde4fa084d7bf403d7d9",
    reference: "",
    name: "ADI test 1",
    description: "123123",
    game_settings: {
      spawn_arc_angle: {
        horizontal: 60,
        vertical: 60,
      },
      no_of_rounds: 5,
      no_of_turns: 5,
      room_sphere_size: 10,
      reaction_sphere_size: 2,
      spawn_dome_size: 7,
      off_trajectory_dome_size: 4,
      max_stamina: 100,
      swap_controls_each_round: true,
    },
    rounds: [
      {
        stimuli_speed: {
          min: 2,
          max: 5,
        },
        stimuli_spawn_pause_time: {
          min: 1,
          max: 3,
        },
        round_number: 1,
        background: "",
        audio: "",
      },
      {
        stimuli_speed: {
          min: 2,
          max: 5,
        },
        stimuli_spawn_pause_time: {
          min: 1,
          max: 3,
        },
        round_number: 2,
        background: "",
        audio: "",
      },
      {
        stimuli_speed: {
          min: 3,
          max: 5,
        },
        stimuli_spawn_pause_time: {
          min: 3,
          max: 5,
        },
        round_number: 3,
        background: "",
        audio: "",
      },
    ],
    stimuli_types: [
      {
        level: 1,
        distribution: 10,
        shoot: {
          positive: {
            on_trajectory: 1,
            off_trajectory_no: 0,
            off_trajectory_yes: 2,
          },
          negative: {
            on_trajectory: 0,
            off_trajectory_no: 0,
            off_trajectory_yes: 1,
          },
        },
        hide: {
          positive: {
            on_trajectory: 0,
            off_trajectory_no: 0,
            off_trajectory_yes: 0,
          },
          negative: {
            on_trajectory: 1,
            off_trajectory_no: 1,
            off_trajectory_yes: 2,
          },
        },
        capture: {
          positive: {
            on_trajectory: 1,
            off_trajectory_no: 0,
            off_trajectory_yes: 0,
          },
          negative: {
            on_trajectory: 0,
            off_trajectory_no: 1,
            off_trajectory_yes: 1,
          },
        },
        magnet: {
          positive: {
            on_trajectory: 1,
            off_trajectory_no: 0,
            off_trajectory_yes: 1,
          },
          negative: {
            on_trajectory: 0,
            off_trajectory_no: 1,
            off_trajectory_yes: 1,
          },
        },
        no_response: {
          positive: {
            on_trajectory: 1,
            off_trajectory_no: 0,
            off_trajectory_yes: 2,
          },
          negative: {
            on_trajectory: 0,
            off_trajectory_no: 0,
            off_trajectory_yes: 0,
          },
        },
      },
      {
        level: 2,
        distribution: 90,
        shoot: {
          positive: {
            on_trajectory: 1,
            off_trajectory_no: 0,
            off_trajectory_yes: 2,
          },
          negative: {
            on_trajectory: 0,
            off_trajectory_no: 0,
            off_trajectory_yes: 1,
          },
        },
        hide: {
          positive: {
            on_trajectory: 0,
            off_trajectory_no: 0,
            off_trajectory_yes: 0,
          },
          negative: {
            on_trajectory: 1,
            off_trajectory_no: 1,
            off_trajectory_yes: 2,
          },
        },
        capture: {
          positive: {
            on_trajectory: 1,
            off_trajectory_no: 0,
            off_trajectory_yes: 0,
          },
          negative: {
            on_trajectory: 0,
            off_trajectory_no: 1,
            off_trajectory_yes: 1,
          },
        },
        magnet: {
          positive: {
            on_trajectory: 1,
            off_trajectory_no: 0,
            off_trajectory_yes: 1,
          },
          negative: {
            on_trajectory: 0,
            off_trajectory_no: 1,
            off_trajectory_yes: 1,
          },
        },
        no_response: {
          positive: {
            on_trajectory: 1,
            off_trajectory_no: 0,
            off_trajectory_yes: 2,
          },
          negative: {
            on_trajectory: 0,
            off_trajectory_no: 0,
            off_trajectory_yes: 0,
          },
        },
      },
    ],
    status: "active",
    createdBy: "687a4f800aa4c40eafea9404",
    stimuli_settings: {
      on_trajectory: {
        positive: 10,
        negative: 90,
      },
      off_trajectory: {
        positive: 40,
        negative: 60,
      },
      off_trajectory_corrected: {
        positive: 90,
        negative: 10,
      },
    },
    createdAt: "2025-07-24T09:33:24.530Z",
    updatedAt: "2025-07-24T09:33:24.530Z",
    id: "6881fde4fa084d7bf403d7d9",
  };
}
