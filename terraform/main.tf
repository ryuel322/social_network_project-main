terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

# Security Group
resource "aws_security_group" "app_sg" {
  name = "social-network-sg"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 80
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# EC2 Instance for Swarm
resource "aws_instance" "swarm_manager" {
  ami                    = "ami-0c7217cdde317cfec"
  instance_type          = "t3.medium"
  vpc_security_group_ids = [aws_security_group.app_sg.id]

  tags = {
    Name = "swarm-manager"
  }
}

# Outputs
output "swarm_manager_ip" {
  value = aws_instance.swarm_manager.public_ip
}