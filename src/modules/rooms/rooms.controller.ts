import { Controller, Post, Body, Get, Param, UseGuards, Patch, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiParam } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateGuestStatusDto } from './dto/update-guest-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth/jwt-auth.guard';
import { GetCurrentUser } from '../../common/decorators/get-current-user.decorator';

@ApiTags('rooms')
@Controller('rooms')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new room as a host' })
  @ApiResponse({ status: 201, description: 'The room has been successfully created.' })
  create(
    @GetCurrentUser('userId') userId: string,
    @Body() createRoomDto: CreateRoomDto,
  ) {
    return this.roomsService.create(userId, createRoomDto);
  }

  @Patch(':id/leave')
  @ApiOperation({ summary: 'Leave a room (quit)' })
  @ApiParam({ name: 'id', description: 'The ID of the room to leave' })
  leaveRoom(
    @Param('id') roomId: string,
    @GetCurrentUser('userId') userId: string,
  ) {
    return this.roomsService.leaveRoom(roomId, userId);
  }

  @Get('my-rooms')
  @ApiOperation({ summary: 'Get all rooms created by the current host' })
  findAllByHost(@GetCurrentUser('userId') userId: string) {
    return this.roomsService.findAllByHost(userId);
  }

  @Patch(':id/join')
  @ApiOperation({ summary: 'Join a room as a guest (or rejoin)' })
  @ApiParam({ name: 'id', description: 'The ID of the room to join' })
  joinRoom(
    @Param('id') roomId: string,
    @GetCurrentUser('userId') userId: string,
  ) {
    return this.roomsService.joinRoom(roomId, userId);
  }

  @Patch(':id/guest/:userId/status')
  @ApiOperation({ summary: 'Update a guest status (mute, paid, etc.)' })
  @ApiParam({ name: 'id', description: 'Room ID' })
  @ApiParam({ name: 'userId', description: 'Guest User ID' })
  updateGuestStatus(
    @Param('id') roomId: string,
    @Param('userId') userId: string,
    @Body() updateGuestStatusDto: UpdateGuestStatusDto,
  ) {
    if (!updateGuestStatusDto || Object.keys(updateGuestStatusDto).length === 0) {
      throw new BadRequestException('At least one status field must be provided (is_muted or is_paid)');
    }
    return this.roomsService.updateGuestStatus(roomId, userId, updateGuestStatusDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get room details by ID' })
  findOne(@Param('id') id: string) {
    return this.roomsService.findOne(id);
  }
}
