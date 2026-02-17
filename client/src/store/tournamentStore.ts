import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { 
  Tournament, 
  TournamentParticipant, 
  TournamentFormat, 
  CreateTournamentForm,
  TournamentStatus,
  TimeControl 
} from '@/types';
import { tournamentService } from '@services/tournamentService';
import { notify } from './uiStore';
import { useAuthStore } from './authStore';

interface TournamentStore {
  // State
  tournaments: Tournament[];
  currentTournament: Tournament | null;
  userTournaments: Tournament[];
  isLoading: boolean;
  searchQuery: string;
  filterStatus: TournamentStatus | 'all';
  filterFormat: TournamentFormat | 'all';

  // Actions
  setTournaments: (tournaments: Tournament[]) => void;
  setCurrentTournament: (tournament: Tournament | null) => void;
  loadTournaments: (filters?: any) => Promise<void>;
  loadUserTournaments: () => Promise<void>;
  loadTournament: (tournamentId: string) => Promise<void>;
  createTournament: (tournamentData: CreateTournamentForm) => Promise<Tournament | null>;
  joinTournament: (tournamentId: string) => Promise<void>;
  leaveTournament: (tournamentId: string) => Promise<void>;
  startTournament: (tournamentId: string) => Promise<void>;
  updateTournament: (tournament: Tournament) => void;
  setSearchQuery: (query: string) => void;
  setFilterStatus: (status: TournamentStatus | 'all') => void;
  setFilterFormat: (format: TournamentFormat | 'all') => void;
  resetFilters: () => void;
  
  // Computed
  getFilteredTournaments: () => Tournament[];
  getUserTournamentStats: () => {
    played: number;
    won: number;
    avgRanking: number;
    totalPrize: number;
  };
}

export const useTournamentStore = create<TournamentStore>()(
  persist(
    (set, get) => ({
      // Initial state
      tournaments: [],
      currentTournament: null,
      userTournaments: [],
      isLoading: false,
      searchQuery: '',
      filterStatus: 'all',
      filterFormat: 'all',

      // Actions
      setTournaments: (tournaments: Tournament[]) => {
        set({ tournaments });
      },

      setCurrentTournament: (tournament: Tournament | null) => {
        set({ currentTournament: tournament });
      },

      loadTournaments: async (filters?: any) => {
        try {
          set({ isLoading: true });
          
          const response = await tournamentService.getTournaments(filters);
          
          if (response.success && response.data) {
            set({ tournaments: response.data });
          } else {
            throw new Error(response.error || 'Failed to load tournaments');
          }
        } catch (error) {
          console.error('Failed to load tournaments:', error);
          notify.error('Load Failed', 'Failed to load tournaments');
        } finally {
          set({ isLoading: false });
        }
      },

      loadUserTournaments: async () => {
        try {
          const { user } = useAuthStore.getState();
          
          if (!user) return;

          const response = await tournamentService.getUserTournaments(user.id);
          
          if (response.success && response.data) {
            set({ userTournaments: response.data });
          }
        } catch (error) {
          console.error('Failed to load user tournaments:', error);
        }
      },

      loadTournament: async (tournamentId: string) => {
        try {
          set({ isLoading: true });
          
          const response = await tournamentService.getTournament(tournamentId);
          
          if (response.success && response.data) {
            set({ currentTournament: response.data });
          } else {
            throw new Error(response.error || 'Tournament not found');
          }
        } catch (error) {
          console.error('Failed to load tournament:', error);
          notify.error('Tournament Not Found', error instanceof Error ? error.message : 'Unknown error');
        } finally {
          set({ isLoading: false });
        }
      },

      createTournament: async (tournamentData: CreateTournamentForm) => {
        try {
          set({ isLoading: true });
          
          const response = await tournamentService.createTournament(tournamentData);
          
          if (response.success && response.data) {
            const newTournament = response.data;
            
            set((state) => ({
              tournaments: [newTournament, ...state.tournaments],
              currentTournament: newTournament,
            }));

            notify.success('Tournament Created', `"${newTournament.name}" has been created successfully`);
            return newTournament;
          } else {
            throw new Error(response.error || 'Failed to create tournament');
          }
        } catch (error) {
          console.error('Failed to create tournament:', error);
          notify.error('Creation Failed', error instanceof Error ? error.message : 'Unknown error');
          return null;
        } finally {
          set({ isLoading: false });
        }
      },

      joinTournament: async (tournamentId: string) => {
        try {
          const response = await tournamentService.joinTournament(tournamentId);
          
          if (response.success && response.data) {
            const updatedTournament = response.data;
            
            // Update tournament in lists
            set((state) => ({
              tournaments: state.tournaments.map(t => 
                t.id === tournamentId ? updatedTournament : t
              ),
              currentTournament: state.currentTournament?.id === tournamentId 
                ? updatedTournament 
                : state.currentTournament,
            }));

            // Add to user tournaments
            get().loadUserTournaments();

            notify.success('Joined Tournament', `Successfully joined "${updatedTournament.name}"`);
          } else {
            throw new Error(response.error || 'Failed to join tournament');
          }
        } catch (error) {
          console.error('Failed to join tournament:', error);
          notify.error('Join Failed', error instanceof Error ? error.message : 'Unknown error');
        }
      },

      leaveTournament: async (tournamentId: string) => {
        try {
          const response = await tournamentService.leaveTournament(tournamentId);
          
          if (response.success && response.data) {
            const updatedTournament = response.data;
            
            // Update tournament in lists
            set((state) => ({
              tournaments: state.tournaments.map(t => 
                t.id === tournamentId ? updatedTournament : t
              ),
              currentTournament: state.currentTournament?.id === tournamentId 
                ? updatedTournament 
                : state.currentTournament,
              userTournaments: state.userTournaments.filter(t => t.id !== tournamentId),
            }));

            notify.success('Left Tournament', 'You have left the tournament');
          } else {
            throw new Error(response.error || 'Failed to leave tournament');
          }
        } catch (error) {
          console.error('Failed to leave tournament:', error);
          notify.error('Leave Failed', error instanceof Error ? error.message : 'Unknown error');
        }
      },

      startTournament: async (tournamentId: string) => {
        try {
          const response = await tournamentService.startTournament(tournamentId);
          
          if (response.success && response.data) {
            const updatedTournament = response.data;
            
            set((state) => ({
              tournaments: state.tournaments.map(t => 
                t.id === tournamentId ? updatedTournament : t
              ),
              currentTournament: state.currentTournament?.id === tournamentId 
                ? updatedTournament 
                : state.currentTournament,
            }));

            notify.success('Tournament Started', 'The tournament has begun!');
          } else {
            throw new Error(response.error || 'Failed to start tournament');
          }
        } catch (error) {
          console.error('Failed to start tournament:', error);
          notify.error('Start Failed', error instanceof Error ? error.message : 'Unknown error');
        }
      },

      updateTournament: (tournament: Tournament) => {
        set((state) => ({
          tournaments: state.tournaments.map(t => 
            t.id === tournament.id ? tournament : t
          ),
          currentTournament: state.currentTournament?.id === tournament.id 
            ? tournament 
            : state.currentTournament,
        }));
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query });
      },

      setFilterStatus: (status: TournamentStatus | 'all') => {
        set({ filterStatus: status });
      },

      setFilterFormat: (format: TournamentFormat | 'all') => {
        set({ filterFormat: format });
      },

      resetFilters: () => {
        set({
          searchQuery: '',
          filterStatus: 'all',
          filterFormat: 'all',
        });
      },

      // Computed
      getFilteredTournaments: () => {
        const { tournaments, searchQuery, filterStatus, filterFormat } = get();
        
        return tournaments.filter(tournament => {
          // Text search
          if (searchQuery) {
            const searchLower = searchQuery.toLowerCase();
            const matchesName = tournament.name.toLowerCase().includes(searchLower);
            const matchesDescription = tournament.description.toLowerCase().includes(searchLower);
            const matchesCreator = tournament.creator.username.toLowerCase().includes(searchLower);
            
            if (!matchesName && !matchesDescription && !matchesCreator) {
              return false;
            }
          }

          // Status filter
          if (filterStatus !== 'all' && tournament.status !== filterStatus) {
            return false;
          }

          // Format filter
          if (filterFormat !== 'all' && tournament.format !== filterFormat) {
            return false;
          }

          return true;
        });
      },

      getUserTournamentStats: () => {
        const { userTournaments } = get();
        const { user } = useAuthStore.getState();
        
        if (!user) {
          return { played: 0, won: 0, avgRanking: 0, totalPrize: 0 };
        }

        const completedTournaments = userTournaments.filter(t => t.status === 'completed');
        
        let totalRanking = 0;
        let wins = 0;
        let totalPrize = 0;

        completedTournaments.forEach(tournament => {
          const participant = tournament.participants.find(p => p.user.id === user.id);
          if (participant) {
            totalRanking += participant.ranking;
            if (participant.ranking === 1) {
              wins++;
            }
            // Add prize calculation logic here based on ranking and prize pool
          }
        });

        return {
          played: completedTournaments.length,
          won: wins,
          avgRanking: completedTournaments.length > 0 ? totalRanking / completedTournaments.length : 0,
          totalPrize,
        };
      },
    }),
    {
      name: 'tournament-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        userTournaments: state.userTournaments,
        filterStatus: state.filterStatus,
        filterFormat: state.filterFormat,
      }),
    }
  )
);

// Tournament utility functions
export const tournamentUtils = {
  getStatusColor: (status: TournamentStatus) => {
    switch (status) {
      case 'registration':
        return 'text-blue-600 bg-blue-100';
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'completed':
        return 'text-gray-600 bg-gray-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  },

  getFormatDescription: (format: TournamentFormat) => {
    switch (format) {
      case 'swiss':
        return 'Players are paired each round based on their current scores and ratings.';
      case 'knockout':
        return 'Single elimination tournament where losers are eliminated.';
      case 'round-robin':
        return 'Every player plays against every other player once.';
      default:
        return 'Tournament format';
    }
  },

  calculateTournamentProgress: (tournament: Tournament) => {
    if (tournament.status === 'registration') return 0;
    if (tournament.status === 'completed') return 100;
    
    const totalRounds = tournament.rules.rounds;
    const completedRounds = tournament.rounds.filter(r => r.status === 'completed').length;
    
    return (completedRounds / totalRounds) * 100;
  },

  getTimeControlString: (timeControl: TimeControl) => {
    const minutes = Math.floor(timeControl.initial / 60);
    const increment = timeControl.increment;
    
    return `${minutes}+${increment}`;
  },

  canJoinTournament: (tournament: Tournament, userId: string) => {
    return (
      tournament.status === 'registration' &&
      tournament.currentPlayers < tournament.maxPlayers &&
      !tournament.participants.some(p => p.user.id === userId)
    );
  },

  canLeaveTournament: (tournament: Tournament, userId: string) => {
    return (
      tournament.status === 'registration' &&
      tournament.participants.some(p => p.user.id === userId)
    );
  },

  canStartTournament: (tournament: Tournament, userId: string) => {
    return (
      tournament.status === 'registration' &&
      tournament.creator.id === userId &&
      tournament.currentPlayers >= 4 // Minimum players
    );
  },

  getTournamentPrizeDistribution: (prizePool: number, participantCount: number) => {
    if (!prizePool) return [];
    
    // Standard distribution: 50%, 30%, 20% for top 3
    return [
      { place: 1, amount: Math.floor(prizePool * 0.5) },
      { place: 2, amount: Math.floor(prizePool * 0.3) },
      { place: 3, amount: Math.floor(prizePool * 0.2) },
    ];
  },

  formatTournamentDate: (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  },
};