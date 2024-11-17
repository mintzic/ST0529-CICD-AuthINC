import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

const DisplayCard = ({ 
  icon: Icon,
  iconColor = "text-blue-600",
  iconBgColor = "bg-blue-100",
  title,
  value,
  loading = false,
  error = null 
}) => {
  if (loading) {
    return (
      <Card className="w-64">
        <CardContent className="pt-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-64">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-4">
            <div className={`p-2 bg-red-100 rounded-lg`}>
              <Icon className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-red-500">Error Loading {title}</p>
              <p className="text-xs text-gray-500">{error}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-64">
      <CardContent className="pt-6">
        <div className="flex items-center space-x-4">
          <div className={`p-2 ${iconBgColor} rounded-lg`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DisplayCard;
